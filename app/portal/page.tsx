import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import FeePaymentForm from "../components/fee-payment-form";
import PortalSignOut from "../components/portal-sign-out";
import {
  getMpesaConfig,
  isValidMpesaCallbackUrl,
} from "../../lib/payments/mpesa";
import {
  getSupabaseSecretKey,
  isSupabaseConfigured,
} from "../../lib/supabase/config";
import { createSupabaseServerClient } from "../../lib/supabase/server";

export const metadata: Metadata = {
  title: "Family portal | Little Rock Learning Centre",
  description:
    "Securely view linked learners, make school fee payments and review confirmed M-Pesa receipts.",
};

const money = new Intl.NumberFormat("en-KE");
const classNames: Record<string, string> = {
  playgroup: "Playgroup",
  pp1: "PP1",
  pp2: "PP2",
  grade_1: "Grade 1",
  grade_2: "Grade 2",
  grade_3: "Grade 3",
};

function PortalSetupMessage({ title, children }: { title: string; children: string }) {
  return (
    <div className="portal-setup-notice" role="status">
      <span className="portal-setup-icon" aria-hidden="true">
        ✳
      </span>
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}

export default function PortalPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="portal-page">
        <div className="portal-page-wrap">
          <PortalSetupMessage title="Your family portal is being prepared">
            Secure access is not available until the school’s Supabase project
            and portal accounts are configured. Please contact the school for
            assistance.
          </PortalSetupMessage>
        </div>
      </main>
    );
  }

  return (
    <Suspense
      fallback={
        <main aria-busy="true" className="portal-page">
          <div className="portal-page-wrap">
            <PortalSetupMessage title="Loading your family portal">
              Please wait while we securely load your family portal.
            </PortalSetupMessage>
          </div>
        </main>
      }
    >
      <AuthenticatedPortal />
    </Suspense>
  );
}

async function AuthenticatedPortal() {
  const supabase = await createSupabaseServerClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();
  const claims = claimsData?.claims;

  if (
    claimsError &&
    claimsError.name !== "AuthSessionMissingError"
  ) {
    throw new Error("Unable to verify the family portal session.");
  }

  if (!claims || typeof claims.sub !== "string") {
    redirect("/portal/login");
  }

  const [studentsResult, paymentResult] = await Promise.all([
    supabase
      .from("students")
      .select("id, full_name, class_level")
      .order("full_name"),
    supabase
      .from("fee_payments")
      .select(
        "id, payment_request_id, student_id, charge_type, period_label, amount_kes, mpesa_receipt, paid_at, transaction_metadata"
      )
      .order("paid_at", { ascending: false })
      .limit(50),
  ]);

  if (studentsResult.error || paymentResult.error) {
    throw new Error("Unable to load the learner’s school portal records.");
  }

  const students = studentsResult.data ?? [];
  const payments = (paymentResult.data ?? []).filter((payment) =>
    students.some((student) => student.id === payment.student_id)
  );
  const mpesaConfig = getMpesaConfig();
  const isPaymentConfigured =
    !!getSupabaseSecretKey() &&
    mpesaConfig !== null &&
    isValidMpesaCallbackUrl(
      mpesaConfig.callbackUrl,
      mpesaConfig.callbackToken
    );

  return (
    <main className="portal-page">
      <div className="portal-page-wrap">
        <div className="portal-heading">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-line" />
              Little Rock family portal
            </p>
            <h1>
              Welcome back,
              <br />
              <span>let’s keep growing.</span>
            </h1>
            <p className="portal-intro">
              View learners linked to your account, pay a school fee, and
              check confirmed M-Pesa receipts.
            </p>
          </div>
          <PortalSignOut />
        </div>

        {students.length === 0 ? (
          <PortalSetupMessage title="No learners are linked to this account">
            Please contact the school office so your family account can be
            connected to your learner’s record.
          </PortalSetupMessage>
        ) : (
          <>
            <section aria-labelledby="learners-heading" className="portal-panel">
              <div className="portal-panel-heading">
                <div>
                  <p className="eyebrow">Your family</p>
                  <h2 id="learners-heading">Linked learners</h2>
                </div>
                <span className="portal-panel-count">
                  {students.length} {students.length === 1 ? "learner" : "learners"}
                </span>
              </div>
              <div className="learner-list">
                {students.map((student) => (
                  <div className="learner-row" key={student.id}>
                    <span className="learner-avatar" aria-hidden="true">
                      {student.full_name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="learner-name">{student.full_name}</span>
                    <span className="learner-class">
                      {classNames[student.class_level]}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <div className="portal-dashboard-grid">
              <section aria-labelledby="payment-heading" className="portal-panel">
                <div className="portal-panel-heading">
                  <div>
                    <p className="eyebrow">Secure checkout</p>
                    <h2 id="payment-heading">Pay a school fee</h2>
                  </div>
                  <span aria-hidden="true" className="portal-panel-symbol">
                    KSh
                  </span>
                </div>
                {isPaymentConfigured ? (
                  <FeePaymentForm students={students} />
                ) : (
                  <PortalSetupMessage title="M-Pesa is not configured yet">
                    The school must add its Safaricom Daraja credentials and
                    public callback URL before payments can be started.
                  </PortalSetupMessage>
                )}
              </section>

              <section aria-labelledby="receipts-heading" className="portal-panel receipt-panel">
                <div className="portal-panel-heading">
                  <div>
                    <p className="eyebrow">Verified transactions</p>
                    <h2 id="receipts-heading">Fee receipts</h2>
                  </div>
                  <span className="receipt-count">
                    {payments.length} {payments.length === 1 ? "receipt" : "receipts"}
                  </span>
                </div>
                {payments.length === 0 ? (
                  <p className="empty-receipts">
                    Confirmed payments will appear here with their M-Pesa
                    receipt number.
                  </p>
                ) : (
                  <div className="receipt-list">
                    {payments.map((payment) => {
                      const learner = students.find(
                        (student) => student.id === payment.student_id
                      );

                      return (
                        <article className="receipt-row" key={payment.id}>
                          <span className="receipt-check" aria-hidden="true">
                            ✓
                          </span>
                          <span className="receipt-details">
                            <strong>
                              {learner?.full_name ?? "Learner"} ·{" "}
                              {payment.charge_type === "tuition"
                                ? "School fees"
                                : "Admission"}
                            </strong>
                            <small>
                              {payment.period_label} ·{" "}
                              {new Date(payment.paid_at).toLocaleDateString(
                                "en-KE",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                }
                              )}
                            </small>
                            <small>M-Pesa receipt: {payment.mpesa_receipt}</small>
                          </span>
                          <strong className="receipt-amount">
                            KSh {money.format(payment.amount_kes)}
                          </strong>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
