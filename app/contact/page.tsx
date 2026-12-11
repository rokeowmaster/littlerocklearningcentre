import type { Metadata } from "next";
import PageIntro from "../components/page-intro";

export const metadata: Metadata = {
  title: "Contact | Little Rock Learning Centre",
  description:
    "Contact Little Rock Learning Centre in Kisumu about admissions, fees and finding the right class for your child.",
};

export default function ContactPage() {
  return (
    <main className="interior-page">
      <div className="interior-wrap">
        <PageIntro
          accent="we’re here to help."
          description="Have a question about joining Little Rock, the fee schedule or finding the right class? Give our team a call."
          eyebrow="Contact"
          title="Let’s start a conversation."
        />
        <section aria-label="Contact details" className="contact-page-grid">
          <article className="contact-page-card">
            <span className="contact-page-icon" aria-hidden="true">
              ☎
            </span>
            <p className="eyebrow">Call our team</p>
            <a href="tel:+254723825886">0723 825 886</a>
            <a href="tel:+254794704066">0794 704 066</a>
          </article>
          <article className="contact-page-card contact-page-location">
            <span className="contact-page-icon" aria-hidden="true">
              ⌖
            </span>
            <p className="eyebrow">Find us</p>
            <h2>Kisumu, Kenya</h2>
            <p>Get in touch with the school to arrange a visit.</p>
          </article>
          <article className="contact-page-card">
            <span className="contact-page-icon" aria-hidden="true">
              ✿
            </span>
            <p className="eyebrow">Admissions</p>
            <h2>A new beginning</h2>
            <p>Our team can walk you through the next steps.</p>
            <a className="contact-page-action" href="/admissions">
              Admissions information <span aria-hidden="true">↗</span>
            </a>
          </article>
        </section>
      </div>
    </main>
  );
}
