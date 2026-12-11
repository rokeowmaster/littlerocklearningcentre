import type { Metadata } from "next";
import AdmissionsApplicationForm from "../components/admissions-application-form";
import PageIntro from "../components/page-intro";
import {
  getSupabaseSecretKey,
  isSupabaseConfigured,
} from "../../lib/supabase/config";

export const metadata: Metadata = {
  title: "Admissions | Little Rock Learning Centre",
  description:
    "Learn how to enquire about Playgroup, pre-primary and Grade 1–3 admissions at Little Rock Learning Centre, Kisumu.",
};

const steps = [
  {
    number: "01",
    title: "Say hello",
    text: "Call our team or visit us in Kisumu. We’ll talk through your child’s needs and the right class level.",
  },
  {
    number: "02",
    title: "Meet Little Rock",
    text: "Arrange a visit to see the learning environment and ask any questions you have.",
  },
  {
    number: "03",
    title: "Plan the next step",
    text: "Our team will guide you through availability, the documents needed and the enrolment process.",
  },
];

export default function AdmissionsPage() {
  const isRegistrationAvailable =
    isSupabaseConfigured() && Boolean(getSupabaseSecretKey());

  return (
    <main className="interior-page">
      <div className="interior-wrap">
        <PageIntro
          accent="starts with a hello."
          description="We’d love to meet your family. Get in touch with our team to ask about joining Little Rock Learning Centre."
          eyebrow="Admissions"
          title="A new beginning"
        />
        <section aria-label="Admissions steps" className="steps-grid">
          {steps.map((step) => (
            <article className="step-card" key={step.number}>
              <span className="step-number">{step.number}</span>
              <h2>{step.title}</h2>
              <p>{step.text}</p>
            </article>
          ))}
        </section>
        <section aria-labelledby="registration-title" className="admissions-registration">
          <div className="registration-intro">
            <p className="eyebrow">Take the first step</p>
            <h2 id="registration-title">
              Tell us about
              <br />
              <span>your little learner.</span>
            </h2>
            <p>
              Share a few details and our admissions team will get in touch to
              talk about classes, availability and arranging a visit.
            </p>
            <div className="registration-note">
              <span aria-hidden="true">✳</span>
              <p>
                Only share the details needed for us to respond. This enquiry
                doesn’t confirm a place.
              </p>
            </div>
          </div>
          <div className="registration-form-card">
            {isRegistrationAvailable ? (
              <AdmissionsApplicationForm />
            ) : (
              <div className="portal-setup-notice" role="status">
                <h3>Online registration is being prepared.</h3>
                <p>
                  Please call our team and we’ll be happy to help you with your
                  enquiry.
                </p>
                <a href="tel:+254723825886">Call 0723 825 886</a>
              </div>
            )}
          </div>
        </section>
        <div className="admissions-fee-note">
          <div>
            <p className="eyebrow">Getting started</p>
            <h2>Clear fees, friendly guidance.</h2>
            <p>
              The fee schedule covers Playgroup, PP1, PP2 and Grades 1–3.
              Contact the school to discuss availability and the admissions
              process.
            </p>
          </div>
          <a className="button button-primary" href="/fees">
            View fee schedule <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="admissions-contact">
          <span>Questions? Call our team</span>
          <a href="tel:+254723825886">0723 825 886</a>
          <a href="tel:+254794704066">0794 704 066</a>
        </div>
      </div>
    </main>
  );
}
