"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "../../lib/supabase/browser";

export default function PortalSignOut() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleSignOut() {
    setError("");
    let signOutError: Error | null = null;

    try {
      const { error } = await createSupabaseBrowserClient().auth.signOut();
      signOutError = error;
    } catch (requestError) {
      signOutError =
        requestError instanceof Error
          ? requestError
          : new Error("The portal could not be reached.");
    }

    if (signOutError) {
      setError("We couldn’t sign you out. Please try again.");
      return;
    }

    router.replace("/portal/login");
    router.refresh();
  }

  return (
    <div className="portal-sign-out">
      <button onClick={handleSignOut} type="button">
        Sign out
      </button>
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
