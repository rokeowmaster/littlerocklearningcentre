import type { Metadata } from "next";
import ResetPasswordForm from "../../components/reset-password-form";
import { isSupabaseConfigured } from "../../../lib/supabase/config";

export const metadata: Metadata = {
  title: "Reset password | Little Rock Learning Centre",
  description: "Request a secure password reset for your Little Rock family portal account.",
};

export default function ResetPasswordPage() {
  return (
    <main className="portal-page portal-login-page">
      <div className="portal-login-card">
        <a className="portal-back-link" href="/portal/login">
          ← Portal sign in
        </a>
        <p className="eyebrow">
          <span className="eyebrow-line" />
          Account help
        </p>
        <h1>
          Reset your
          <br />
          <span>password.</span>
        </h1>
        {isSupabaseConfigured() ? (
          <ResetPasswordForm />
        ) : (
          <div className="portal-setup-notice" role="status">
            <p>The family portal is not configured yet.</p>
          </div>
        )}
      </div>
    </main>
  );
}
