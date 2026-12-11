import type { Metadata } from "next";
import Link from "next/link";
import PortalLoginForm from "../../components/portal-login-form";
import { isSupabaseConfigured } from "../../../lib/supabase/config";

export const metadata: Metadata = {
  title: "Portal sign in | Little Rock Learning Centre",
  description: "Secure sign in to the Little Rock Learning Centre family portal.",
};

export default function PortalLoginPage() {
  return (
    <main className="portal-page portal-login-page">
      <div className="portal-login-card">
        <a className="portal-back-link" href="/portal">
          ← Family portal
        </a>
        <p className="eyebrow">
          <span className="eyebrow-line" />
          Little Rock family portal
        </p>
        <h1>
          Welcome
          <br />
          <span>back.</span>
        </h1>
        <p className="portal-login-copy">
          Sign in to view linked learners and confirmed fee receipts.
        </p>
        {isSupabaseConfigured() ? (
          <PortalLoginForm />
        ) : (
          <div className="portal-setup-notice" role="status">
            <h2>Sign-in is not set up yet</h2>
            <p>
              The school’s portal service must be configured before family
              accounts can sign in. Please contact the school office.
            </p>
          </div>
        )}
        {isSupabaseConfigured() && (
          <Link className="forgot-password-link" href="/portal/reset-password">
            Forgot your password?
          </Link>
        )}
      </div>
    </main>
  );
}
