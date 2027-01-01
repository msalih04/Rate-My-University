"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

type MeResponse = {
  configured: boolean;
  refreshed: boolean;
  user: { email: string; displayName: string | null } | null;
};

export function AccountMenu() {
  const pathname = usePathname();
  const router = useRouter();
  const [state, setState] = useState<MeResponse | null>(null);
  const [signOutFailed, setSignOutFailed] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((me: MeResponse) => {
        setState(me);
        // The page was rendered with the expired session, so render it again as signed in.
        if (me.refreshed) router.refresh();
      })
      .catch(() => setState((prev) => prev ?? { configured: false, refreshed: false, user: null }));
  }, [pathname, router]);

  if (!state || !state.configured) return null;

  if (!state.user) {
    return (
      <Link
        href="/sign-in"
        className="rounded-full border border-border-c px-2.5 py-2 font-medium text-ink sm:px-4 hover:bg-card-muted transition-colors"
      >
        Sign in
      </Link>
    );
  }

  async function handleSignOut() {
    const res = await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    if (!res?.ok) return setSignOutFailed(true);
    // Intentional hard navigation (not router.push): forces this component
    // and any server components to re-check the now-cleared session cookie.
    window.location.href = "/";
  }

  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-48 truncate text-muted lg:inline" title={state.user.email}>
        {state.user.email}
      </span>
      <button
        onClick={handleSignOut}
        title={signOutFailed ? "Couldn't sign out. Check your connection." : undefined}
        className="rounded-full border border-border-c px-2.5 py-2 font-medium text-ink sm:px-4 hover:bg-card-muted transition-colors"
      >
        {signOutFailed ? "Try again" : "Sign out"}
      </button>
    </div>
  );
}
