import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import {
  getDarajaErrorMessage,
  getMpesaAccessToken,
  getMpesaConfig,
  getMpesaPassword,
  getMpesaTimestamp,
  getSchoolFee,
  isValidMpesaCallbackUrl,
  normalizeKenyanPhone,
} from "../../../../../lib/payments/mpesa";
import {
  getSupabaseSecretKey,
  getSupabaseConfig,
} from "../../../../../lib/supabase/config";
import { createSupabaseAdminClient } from "../../../../../lib/supabase/admin";
import { createSupabaseServerClient } from "../../../../../lib/supabase/server";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");

  if (!origin || origin !== new URL(request.url).origin) {
    return errorResponse("This payment request could not be verified.", 403);
  }

  const supabaseConfig = getSupabaseConfig();
  const mpesaConfig = getMpesaConfig();

  if (!supabaseConfig || !getSupabaseSecretKey()) {
    return errorResponse(
      "The secure school payment service has not been configured.",
      503
    );
  }

  if (
    !mpesaConfig ||
    !isValidMpesaCallbackUrl(mpesaConfig.callbackUrl, mpesaConfig.callbackToken)
  ) {
    return errorResponse(
      "Safaricom M-Pesa is not configured. Contact the school office.",
      503
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse("Please submit a valid payment request.", 400);
  }

  if (!isRecord(body)) {
    return errorResponse("Please submit a valid payment request.", 400);
  }

  const studentId = typeof body.studentId === "string" ? body.studentId : "";
  const chargeType =
    body.chargeType === "tuition" || body.chargeType === "admission"
      ? body.chargeType
      : null;
  const periodLabel =
    typeof body.periodLabel === "string" ? body.periodLabel.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const normalizedPhone = normalizeKenyanPhone(phone);

  if (!studentId || !chargeType || !normalizedPhone) {
    return errorResponse(
      "Choose a learner and fee, then enter a valid Kenyan M-Pesa number.",
      400
    );
  }

  if (
    (chargeType === "admission" && periodLabel !== "Admission") ||
    (chargeType === "tuition" &&
      !/^20\d{2} Term [1-3]$/.test(periodLabel))
  ) {
    return errorResponse("Choose a valid school fee period.", 400);
  }

  const supabase = await createSupabaseServerClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();
  const claims = claimsData?.claims;

  if (claimsError) {
    return errorResponse("Unable to verify your family portal session.", 401);
  }

  if (!claims || typeof claims.sub !== "string") {
    return errorResponse("Please sign in to the family portal first.", 401);
  }

  const { data: student, error: studentError } = await supabase
    .from("students")
    .select("id, full_name, class_level")
    .eq("id", studentId)
    .eq("guardian_id", claims.sub)
    .maybeSingle();

  if (studentError) {
    return errorResponse("Unable to verify the selected learner.", 500);
  }

  if (!student) {
    return errorResponse("This learner is not linked to your portal account.", 404);
  }

  const amount = getSchoolFee(student.class_level, chargeType);

  if (amount === null) {
    return errorResponse("The fee for this class level is not available.", 400);
  }

  const { data: existingPayment, error: existingPaymentError } = await supabase
    .from("fee_payments")
    .select("id")
    .eq("student_id", student.id)
    .eq("charge_type", chargeType)
    .eq("period_label", periodLabel)
    .maybeSingle();

  if (existingPaymentError) {
    return errorResponse("Unable to check the learner’s fee record.", 500);
  }

  if (existingPayment) {
    return errorResponse(
      "This fee has already been paid for the selected period.",
      409
    );
  }

  const admin = createSupabaseAdminClient();
  const accountReference = `LR${randomBytes(5).toString("hex").toUpperCase()}`;
  const { data: payment, error: insertError } = await admin
    .from("payment_requests")
    .insert({
      guardian_id: claims.sub,
      student_id: student.id,
      charge_type: chargeType,
      period_label: periodLabel,
      amount_kes: amount,
      phone_number: normalizedPhone,
      account_reference: accountReference,
    })
    .select("id")
    .single();

  if (insertError || !payment) {
    if (insertError?.code === "23505") {
      return errorResponse(
        "A payment for this learner and period is already in progress or recorded.",
        409
      );
    }

    console.error("Could not save M-Pesa payment request.", insertError);
    return errorResponse("Unable to prepare the fee payment. Please try again.", 500);
  }

  const timestamp = getMpesaTimestamp();

  try {
    const accessToken = await getMpesaAccessToken(mpesaConfig);
    const stkResponse = await fetch(
      `${mpesaConfig.baseUrl}/mpesa/stkpush/v1/processrequest`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          BusinessShortCode: mpesaConfig.shortCode,
          Password: getMpesaPassword(mpesaConfig, timestamp),
          Timestamp: timestamp,
          TransactionType: mpesaConfig.transactionType,
          Amount: amount,
          PartyA: normalizedPhone,
          PartyB: mpesaConfig.shortCode,
          PhoneNumber: normalizedPhone,
          CallBackURL: mpesaConfig.callbackUrl,
          AccountReference: accountReference,
          TransactionDesc:
            chargeType === "admission" ? "Admission fee" : "School fees",
        }),
        signal: AbortSignal.timeout(15_000),
      }
    );
    const result: unknown = await stkResponse.json();
    const resultRecord = isRecord(result) ? result : null;
    const checkoutRequestId =
      typeof resultRecord?.CheckoutRequestID === "string"
        ? resultRecord.CheckoutRequestID
        : "";
    const merchantRequestId =
      typeof resultRecord?.MerchantRequestID === "string"
        ? resultRecord.MerchantRequestID
        : "";
    const responseCode = resultRecord?.ResponseCode;

    if (
      !stkResponse.ok ||
      responseCode !== "0" ||
      !checkoutRequestId ||
      !merchantRequestId
    ) {
      const description = getDarajaErrorMessage(result);
      const { error: updateError } = await admin
        .from("payment_requests")
        .update({
          status: "failed",
          result_description: description,
          updated_at: new Date().toISOString(),
        })
        .eq("id", payment.id);

      if (updateError) {
        console.error("Could not save rejected M-Pesa request.", updateError);
        return errorResponse(
          "Safaricom rejected the request and its status could not be saved. Contact the school before retrying.",
          500
        );
      }

      return errorResponse(description, 502);
    }

    const { error: updateError } = await admin
      .from("payment_requests")
      .update({
        merchant_request_id: merchantRequestId,
        checkout_request_id: checkoutRequestId,
        result_description: "M-Pesa prompt sent",
        updated_at: new Date().toISOString(),
      })
      .eq("id", payment.id);

    if (updateError) {
      console.error("Could not save the M-Pesa checkout reference.", updateError);
      return errorResponse(
        "Safaricom sent a payment prompt, but the school could not save its reference. Contact the school before retrying.",
        500
      );
    }

    return NextResponse.json(
      { paymentRequestId: payment.id },
      { status: 202, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    const description =
      error instanceof Error
        ? error.message
        : "Safaricom could not be reached.";
    const { error: updateError } = await admin
      .from("payment_requests")
      .update({
        status: "failed",
        result_description: "Safaricom payment initiation failed",
        updated_at: new Date().toISOString(),
      })
      .eq("id", payment.id);

    if (updateError) {
      console.error("Could not save failed M-Pesa request.", updateError);
      return errorResponse(
        "The payment request could not be confirmed or saved. Contact the school before retrying.",
        500
      );
    }

    console.error("Safaricom M-Pesa payment initiation failed.", description);
    return errorResponse(
      "Safaricom could not start the payment. Please check the number and try again.",
      502
    );
  }
}
