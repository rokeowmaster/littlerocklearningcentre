import type { Metadata } from "next";
import UpdatePasswordForm from "../../components/update-password-form";

export const metadata: Metadata = {
  title: "Choose a new password | Little Rock Learning Centre",
  description: "Choose a new password for your Little Rock family portal account.",
};

export default function UpdatePasswordPage() {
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
          Choose a new
          <br />
          <span>password.</span>
        </h1>
        <UpdatePasswordForm />
      </div>
    </main>
  );
}
