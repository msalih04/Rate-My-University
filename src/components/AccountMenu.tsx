"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOutLocal } from "@/lib/cognitoClient";

type MeResponse = {
  configured: boolean;
  user: { email: string; displayName: string | null } | null;
};

export function AccountMenu() {
  const [state, setState] = useState<MeResponse | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then(setState)
      .catch(() => setState({ configured: false, user: null }));
  }, []);

  if (!state || !state.configured) return null;

  if (!state.user) {
    return (
      <Link
        href="/sign-in"
        className="rounded-full border border-border-c px-4 py-2 text-sm font-medium text-ink hover:bg-card-muted transition-colors"
      >
        Sign in
      </Link>
    );
  }

  async function handleSignOut() {
    signOutLocal();
    await fetch("/api/auth/logout", { method: "POST" });
    // Intentional hard navigation (not router.push): forces this component
    // and any server components to re-check the now-cleared session cookie.
    window.location.href = "/";
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="hidden sm:inline text-muted">{state.user.email}</span>
      <button
        onClick={handleSignOut}
        className="rounded-full border border-border-c px-4 py-2 font-medium text-ink hover:bg-card-muted transition-colors"
      >
        Sign out
      </button>
    </div>
  );
}
