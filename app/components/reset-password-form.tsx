"use client";

import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "../../lib/supabase/browser";

export default function ResetPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        { redirectTo: `${window.location.origin}/portal/update-password` }
      );

      if (resetError) {
        setError("We couldn’t send a reset email. Please try again.");
      } else {
        setMessage(
          "If an account exists for this address, a password reset link has been sent."
        );
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The portal could not be reached. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="portal-form" onSubmit={handleSubmit}>
      <p className="portal-login-copy">
        Enter the email linked to your portal account and we’ll send a reset link.
      </p>
      <label htmlFor="reset-email">Email address</label>
      <input
        autoComplete="email"
        id="reset-email"
        onChange={(event) => setEmail(event.target.value)}
        required
        type="email"
        value={email}
      />
      {message && (
        <p aria-live="polite" className="form-message form-message-success">
          {message}
        </p>
      )}
      {error && (
        <p aria-live="polite" className="form-message form-message-error">
          {error}
        </p>
      )}
      <button className="button button-primary portal-submit" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}
