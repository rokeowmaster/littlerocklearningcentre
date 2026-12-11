import type { Metadata } from "next";
import PageIntro from "../components/page-intro";

export const metadata: Metadata = {
  title: "Fees | Little Rock Learning Centre",
  description:
    "View Little Rock Learning Centre’s per-term school fees and one-time admission fees for Playgroup, pre-primary and Grades 1–3.",
};

const tuition = [
  { className: "Playgroup", fee: "KSh 3,500" },
  { className: "PP1", fee: "KSh 3,500" },
  { className: "PP2", fee: "KSh 3,500" },
  { className: "Grades 1–3", fee: "KSh 4,000" },
];

const admission = [
  { className: "Pre-school (Playgroup, PP1 & PP2)", fee: "KSh 1,000" },
  { className: "Grades 1–3", fee: "KSh 1,500" },
];

export default function FeesPage() {
  return (
    <main className="interior-page">
      <div className="interior-wrap">
        <PageIntro
          accent="no surprises."
          description="The fee amounts below are taken from the school’s supplied fee structure. Tuition is charged per term; admission is listed separately."
          eyebrow="Fees & payments"
          title="Clear fees,"
        />
        <div className="fees-columns">
          <section aria-labelledby="tuition-heading" className="fee-panel">
            <div className="fee-panel-heading">
              <div>
                <p className="eyebrow">01 · Per term</p>
                <h2 id="tuition-heading">School fees</h2>
              </div>
              <span aria-hidden="true">↗</span>
            </div>
            <div className="fee-table">
              {tuition.map((item) => (
                <div className="fee-row" key={item.className}>
                  <span>{item.className}</span>
                  <strong>{item.fee}</strong>
                </div>
              ))}
            </div>
            <p className="fee-footnote">
              All school fee amounts are per term.
            </p>
          </section>
          <section aria-labelledby="admission-heading" className="fee-panel fee-panel-admission">
            <div className="fee-panel-heading">
              <div>
                <p className="eyebrow">02 · One time</p>
                <h2 id="admission-heading">Admission fees</h2>
              </div>
              <span aria-hidden="true">✳</span>
            </div>
            <div className="fee-table">
              {admission.map((item) => (
                <div className="fee-row" key={item.className}>
                  <span>{item.className}</span>
                  <strong>{item.fee}</strong>
                </div>
              ))}
            </div>
            <p className="fee-footnote">
              Admission fees are separate from per-term school fees.
            </p>
          </section>
        </div>
        <div className="fee-actions">
          <div>
            <h2>Pay securely through the family portal.</h2>
            <p>
              Sign in to view linked learners, start an M-Pesa payment and see
              receipts after Safaricom confirms them.
            </p>
          </div>
          <div className="fee-action-links">
            <a className="button button-primary" href="/portal">
              Open student portal <span aria-hidden="true">↗</span>
            </a>
            <a
              className="fee-pdf-link"
              download
              href="/fee-structure.pdf"
              rel="noreferrer"
              target="_blank"
            >
              Download original fee structure (PDF)
            </a>
          </div>
        </div>
        <p className="fee-disclaimer">
          For questions about the fee schedule, contact the school directly.
          Only confirmed M-Pesa payments are added to the portal ledger.
        </p>
      </div>
    </main>
  );
}
