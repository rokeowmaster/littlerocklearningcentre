import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import {
  getMpesaAccessToken,
  getMpesaConfig,
  getMpesaPassword,
  getMpesaTimestamp,
  normalizeKenyanPhone,
} from "../../../../../../lib/payments/mpesa";
import { getSupabaseSecretKey } from "../../../../../../lib/supabase/config";
import { createSupabaseAdminClient } from "../../../../../../lib/supabase/admin";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function response(resultCode: number, resultDesc: string, status = 200) {
  return NextResponse.json(
    { ResultCode: resultCode, ResultDesc: resultDesc },
    { status, headers: { "Cache-Control": "no-store" } }
  );
}

function readMetadataItems(value: unknown): Map<string, string | number> | null {
  if (!isRecord(value) || !Array.isArray(value.Item)) return null;

  const items = new Map<string, string | number>();

  for (const item of value.Item) {
    if (
      !isRecord(item) ||
      typeof item.Name !== "string" ||
      (typeof item.Value !== "string" && typeof item.Value !== "number")
    ) {
      continue;
    }
    items.set(item.Name, item.Value);
  }

  return items;
}

function getString(value: string | number | undefined) {
  return value === undefined ? null : String(value);
}

export async function POST(
  request: Request,
  context: RouteContext<"/api/payments/mpesa/callback/[token]">
) {
  const config = getMpesaConfig();

  if (!config || !getSupabaseSecretKey()) {
    return response(1, "Payment callback service is not configured.", 503);
  }

  const { token } = await context.params;
  const providedToken = Buffer.from(token);
  const expectedToken = Buffer.from(config.callbackToken);

  if (
    providedToken.length !== expectedToken.length ||
    !timingSafeEqual(providedToken, expectedToken)
  ) {
    return response(1, "Invalid callback token.", 401);
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return response(1, "Invalid callback body.", 400);
  }

  const callbackBody = isRecord(body) && isRecord(body.Body) ? body.Body : null;
  const callback = callbackBody && isRecord(callbackBody.stkCallback)
    ? callbackBody.stkCallback
    : null;
  const checkoutRequestId =
    typeof callback?.CheckoutRequestID === "string"
      ? callback.CheckoutRequestID
      : "";
  const merchantRequestId =
    typeof callback?.MerchantRequestID === "string"
      ? callback.MerchantRequestID
      : "";
  const resultCode = callback?.ResultCode;

  if (
    !callback ||
    !checkoutRequestId ||
    !merchantRequestId ||
    (typeof resultCode !== "number" && typeof resultCode !== "string")
  ) {
    return response(1, "The payment callback is incomplete.", 400);
  }

  const admin = createSupabaseAdminClient();
  const { data: payment, error: paymentError } = await admin
    .from("payment_requests")
    .select(
      "id, guardian_id, student_id, charge_type, period_label, amount_kes, phone_number, account_reference, merchant_request_id, checkout_request_id, status, mpesa_receipt"
    )
    .eq("checkout_request_id", checkoutRequestId)
    .maybeSingle();

  if (paymentError) {
    console.error("Could not load M-Pesa callback payment.", paymentError);
    return response(1, "Unable to load payment request.", 500);
  }

  if (!payment) {
    return response(1, "Payment request is not ready yet.", 503);
  }

  if (
    payment.merchant_request_id !== merchantRequestId ||
    payment.checkout_request_id !== checkoutRequestId
  ) {
    return response(1, "Payment reference does not match.", 400);
  }

  if (payment.status === "paid") {
    return response(0, "Payment was already recorded.");
  }

  if (String(resultCode) !== "0") {
    const description =
      typeof callback.ResultDesc === "string"
        ? callback.ResultDesc.slice(0, 250)
        : "M-Pesa payment was not completed.";
    const { error: updateError } = await admin
      .from("payment_requests")
      .update({
        status: "failed",
        result_description: description,
        updated_at: new Date().toISOString(),
      })
      .eq("id", payment.id)
      .eq("status", "pending");

    if (updateError) {
      console.error("Could not save failed M-Pesa callback.", updateError);
      return response(1, "Unable to save payment result.", 500);
    }

    return response(0, "Payment result recorded.");
  }

  const metadataRecord = isRecord(callback.CallbackMetadata)
    ? callback.CallbackMetadata
    : null;
  const metadata = readMetadataItems(metadataRecord);
  const amount = Number(metadata?.get("Amount"));
  const mpesaReceipt = getString(metadata?.get("MpesaReceiptNumber"));
  const paidPhone = normalizeKenyanPhone(
    getString(metadata?.get("PhoneNumber")) ?? ""
  );

  if (
    !metadata ||
    !Number.isInteger(amount) ||
    amount !== payment.amount_kes ||
    !mpesaReceipt ||
    !paidPhone ||
    paidPhone !== payment.phone_number
  ) {
    return response(1, "Payment details do not match the school fee request.", 400);
  }

  try {
    const accessToken = await getMpesaAccessToken(config);
    const timestamp = getMpesaTimestamp();
    const queryResponse = await fetch(
      `${config.baseUrl}/mpesa/stkpushquery/v1/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          BusinessShortCode: config.shortCode,
          Password: getMpesaPassword(config, timestamp),
          Timestamp: timestamp,
          CheckoutRequestID: checkoutRequestId,
        }),
        signal: AbortSignal.timeout(15_000),
      }
    );
    const queryResult: unknown = await queryResponse.json();

    if (!isRecord(queryResult)) {
      return response(1, "Safaricom returned an invalid payment confirmation.", 503);
    }

    if (
      !queryResponse.ok ||
      queryResult.ResponseCode !== "0" ||
      String(queryResult.ResultCode) !== "0" ||
      queryResult.CheckoutRequestID !== checkoutRequestId ||
      queryResult.MerchantRequestID !== merchantRequestId
    ) {
      return response(1, "Safaricom has not confirmed this payment yet.", 503);
    }

    const { data: recorded, error: recordError } = await admin.rpc(
      "record_mpesa_payment",
      {
        p_payment_request_id: payment.id,
        p_amount_kes: amount,
        p_mpesa_receipt: mpesaReceipt,
        p_paid_at: new Date().toISOString(),
        p_transaction_metadata: {
          account_reference: payment.account_reference,
          checkout_request_id: checkoutRequestId,
          merchant_request_id: merchantRequestId,
          callback_metadata: Object.fromEntries(metadata),
          stk_query_result: {
            ResponseCode: queryResult.ResponseCode as string,
            ResultCode: String(queryResult.ResultCode),
          },
        },
      }
    );

    if (recordError || recorded !== true) {
      console.error("Could not add verified M-Pesa payment to the ledger.", recordError);
      return response(1, "Unable to record confirmed payment.", 500);
    }

    return response(0, "Confirmed payment recorded.");
  } catch (error) {
    console.error(
      "Safaricom payment confirmation failed.",
      error instanceof Error ? error.message : "Unknown confirmation error."
    );
    return response(1, "Unable to verify payment with Safaricom yet.", 503);
  }
}
