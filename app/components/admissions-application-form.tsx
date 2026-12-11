"use client";

import { useState, type FormEvent } from "react";

const classOptions = [
  ["playgroup", "Playgroup"],
  ["pp1", "PP1"],
  ["pp2", "PP2"],
  ["grade_1", "Grade 1"],
  ["grade_2", "Grade 2"],
  ["grade_3", "Grade 3"],
] as const;

export default function AdmissionsApplicationForm() {
  const [message, setMessage] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/admissions/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(formData)),
      });
      const result: { error?: string } = await response.json();

      if (!response.ok) {
        setMessage(result.error ?? "We couldn’t send your application. Please try again.");
        return;
      }

      form.reset();
      setIsSubmitted(true);
    } catch {
      setMessage("We couldn’t reach the school. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSubmitted) {
    return (
      <div aria-live="polite" className="application-confirmation" role="status">
        <span aria-hidden="true">✓</span>
        <h3>Thank you for reaching out.</h3>
        <p>
          Your application has been sent to our school team. We’ll be in touch
          about the next steps.
        </p>
        <button
          className="button-text application-reset"
          onClick={() => setIsSubmitted(false)}
          type="button"
        >
          Send another application <span aria-hidden="true">→</span>
        </button>
      </div>
    );
  }

  return (
    <form className="portal-form admissions-application-form" onSubmit={handleSubmit}>
      <div className="application-field">
        <label htmlFor="guardian-name">Parent or guardian name</label>
        <input
          autoComplete="name"
          id="guardian-name"
          maxLength={100}
          name="guardianName"
          required
        />
      </div>
      <div className="application-field">
        <label htmlFor="guardian-email">Email address</label>
        <input
          autoComplete="email"
          id="guardian-email"
          maxLength={254}
          name="guardianEmail"
          required
          type="email"
        />
      </div>
      <div className="application-field">
        <label htmlFor="guardian-phone">Phone number</label>
        <input
          autoComplete="tel"
          id="guardian-phone"
          maxLength={24}
          name="guardianPhone"
          required
          type="tel"
        />
      </div>
      <div className="application-field">
        <label htmlFor="student-name">Child’s name</label>
        <input
          autoComplete="off"
          id="student-name"
          maxLength={100}
          name="studentName"
          required
        />
      </div>
      <div className="application-field">
        <label htmlFor="requested-class">Class you’re interested in</label>
        <select defaultValue="" id="requested-class" name="requestedClass" required>
          <option disabled value="">
            Choose a class
          </option>
          {classOptions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="application-field application-field-wide">
        <label htmlFor="application-message">Anything you’d like us to know? (optional)</label>
        <textarea
          id="application-message"
          maxLength={1000}
          name="message"
          placeholder="Share a question or the best time to reach you."
          rows={4}
        />
      </div>
      <div aria-hidden="true" className="application-honeypot">
        <label htmlFor="application-website">Leave this field empty</label>
        <input
          autoComplete="off"
          id="application-website"
          name="website"
          tabIndex={-1}
        />
      </div>
      <label className="application-consent application-field-wide">
        <input name="consent" required type="checkbox" value="yes" />
        <span>
          I agree that Little Rock Learning Centre may use these details to
          respond to my admissions enquiry.
        </span>
      </label>
      {message && (
        <p aria-live="polite" className="form-message form-message-error application-field-wide">
          {message}
        </p>
      )}
      <button
        className="button button-primary portal-submit application-field-wide"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Sending your application…" : "Send admissions enquiry"}
        <span aria-hidden="true">↗</span>
      </button>
      <p className="portal-help application-field-wide">
        This is an enquiry, not a confirmed place. Our team will contact you to
        discuss availability and next steps.
      </p>
    </form>
  );
}
