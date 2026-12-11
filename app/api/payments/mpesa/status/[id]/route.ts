import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "../../../../../../lib/supabase/server";
import { getSupabaseConfig } from "../../../../../../lib/supabase/config";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/payments/mpesa/status/[id]">
) {
  if (!getSupabaseConfig()) {
    return NextResponse.json(
      { error: "The school portal is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { id } = await context.params;

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json(
      { error: "Invalid payment reference." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();
  const claims = claimsData?.claims;

  if (claimsError || !claims || typeof claims.sub !== "string") {
    return NextResponse.json(
      { error: "Sign in to view this payment." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { data: payment, error } = await supabase
    .from("payment_requests")
    .select("status, result_description, mpesa_receipt")
    .eq("id", id)
    .eq("guardian_id", claims.sub)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to check this payment." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!payment) {
    return NextResponse.json(
      { error: "Payment request not found." },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      status: payment.status,
      message: payment.status === "failed" ? payment.result_description : null,
      receipt: payment.mpesa_receipt,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
