"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "../../lib/supabase/browser";

export default function UpdatePasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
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
      const { error: updateError } = await supabase.auth.updateUser({ password });

      if (updateError) {
        setError("This reset link may have expired. Request a new one and try again.");
        return;
      }

      setMessage("Password updated. Taking you to the family portal…");
      router.replace("/portal");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The password could not be updated. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="portal-form" onSubmit={handleSubmit}>
      <label htmlFor="new-password">New password</label>
      <input
        autoComplete="new-password"
        id="new-password"
        minLength={8}
        onChange={(event) => setPassword(event.target.value)}
        required
        type="password"
        value={password}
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
        {isSubmitting ? "Updating…" : "Update password"}
      </button>
    </form>
  );
}
