"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "../../lib/supabase/browser";

export default function PortalLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage("We couldn’t sign you in. Check your details and try again.");
        return;
      }

      router.replace("/portal");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The portal could not be reached. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="portal-form" onSubmit={handleSubmit}>
      <label htmlFor="portal-email">Email address</label>
      <input
        autoComplete="email"
        id="portal-email"
        onChange={(event) => setEmail(event.target.value)}
        required
        type="email"
        value={email}
      />
      <label htmlFor="portal-password">Password</label>
      <input
        autoComplete="current-password"
        id="portal-password"
        onChange={(event) => setPassword(event.target.value)}
        required
        type="password"
        value={password}
      />
      {message && (
        <p aria-live="polite" className="form-message form-message-error">
          {message}
        </p>
      )}
      <button className="button button-primary portal-submit" disabled={isSubmitting}>
        {isSubmitting ? "Signing in…" : "Sign in securely"}
      </button>
      <p className="portal-help">
        Need portal access? Please contact the school office.
      </p>
    </form>
  );
}
