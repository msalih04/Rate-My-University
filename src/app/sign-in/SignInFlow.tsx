"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { CognitoUser, CognitoUserSession } from "amazon-cognito-identity-js";
import {
  cleanCode,
  clearStoredTokens,
  signIn,
  beginMfaSetup,
  confirmMfaSetup,
  confirmSignUp,
  resendConfirmationCode,
  submitMfaCode,
  totpAuthUri,
} from "@/lib/cognitoClient";

type Step = "credentials" | "confirm-email" | "mfa-setup" | "mfa-code";

async function establishServerSession(session: CognitoUserSession, next: string) {
  const res = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      idToken: session.getIdToken().getJwtToken(),
      accessToken: session.getAccessToken().getJwtToken(),
      refreshToken: session.getRefreshToken().getToken(),
    }),
  }).catch(() => null);
  if (!res?.ok) throw new Error("Signed in, but couldn't start your session. Please try again.");
  clearStoredTokens();
  // Intentional hard navigation (not router.push): AccountMenu only reads the
  // session cookie on mount, and server components need a fresh request too.
  window.location.href = next;
}

export function SignInFlow({ next }: { next: string }) {
  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pendingUser, setPendingUser] = useState<CognitoUser | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  // Cognito codes work once, so if only our own server call fails, retry that and not the code.
  const [cognitoSession, setCognitoSession] = useState<CognitoUserSession | null>(null);
  const [resent, setResent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (step !== "mfa-setup" || !secret) return;
    let cancelled = false;
    import("qrcode").then((QRCode) => {
      QRCode.toDataURL(totpAuthUri(email, secret)).then((url) => {
        if (!cancelled) setQrDataUrl(url);
      });
    });
    return () => {
      cancelled = true;
    };
  }, [step, secret, email]);

  function startOver() {
    setStep("credentials");
    setPassword("");
    setCode("");
    setPendingUser(null);
    setCognitoSession(null);
    setSecret(null);
    setQrDataUrl(null);
    setResent(false);
    setError(null);
  }

  /** Runs one step of signing in. The button stays busy on success, because the next page is already loading. */
  async function run(action: () => Promise<"done" | "next-step">, fallback: string) {
    setError(null);
    setSubmitting(true);
    try {
      if ((await action()) === "done") return;
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : fallback);
    }
    setSubmitting(false);
  }

  async function finish(getSession: () => Promise<CognitoUserSession>) {
    const session = cognitoSession ?? (await getSession());
    setCognitoSession(session);
    await establishServerSession(session, next);
    return "done" as const;
  }

  async function sendEmailCode() {
    setResent(false);
    await resendConfirmationCode(email.trim());
    setResent(true);
  }

  async function checkCredentials() {
    const result = await signIn(email.trim(), password).catch((err: Error) => {
      if (err.name === "UserNotConfirmedException") return null;
      throw err;
    });
    if (!result) {
      setStep("confirm-email");
      await sendEmailCode();
      return "next-step" as const;
    }
    if (result.status === "SUCCESS") {
      await establishServerSession(result.session, next);
      return "done" as const;
    }

    setPendingUser(result.user);
    if (result.status === "MFA_SETUP_REQUIRED") {
      setSecret(await beginMfaSetup(result.user));
      setStep("mfa-setup");
    } else {
      setStep("mfa-code");
    }
    return "next-step" as const;
  }

  function handleCredentialsSubmit(e: React.FormEvent) {
    e.preventDefault();
    return run(checkCredentials, "Sign in failed. Please try again.");
  }

  function handleConfirmEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    return run(async () => {
      await confirmSignUp(email.trim(), cleanCode(code));
      setCode("");
      return checkCredentials();
    }, "That code didn't work.");
  }

  function handleMfaSetupSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pendingUser) return;
    return run(() => finish(() => confirmMfaSetup(pendingUser, cleanCode(code))), "That code didn't work.");
  }

  function handleMfaCodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pendingUser) return;
    return run(() => finish(() => submitMfaCode(pendingUser, cleanCode(code))), "That code didn't work.");
  }

  if (step === "mfa-setup") {
    return (
      <form onSubmit={handleMfaSetupSubmit} className="space-y-4">
        <p className="text-sm text-muted">
          Set up two-factor authentication. Scan this QR code with an authenticator app (Google Authenticator, Authy, 1Password...).
        </p>
        {qrDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qrDataUrl} alt="Scan with your authenticator app" className="mx-auto h-48 w-48 rounded-lg border border-border-c" />
        ) : (
          <div className="mx-auto h-48 w-48 animate-pulse rounded-lg bg-card-muted" />
        )}
        {secret ? (
          <p className="text-center text-xs text-muted">
            Can&apos;t scan? Enter this code manually: <span className="break-all font-mono text-ink">{secret}</span>
          </p>
        ) : null}
        <div>
          <label htmlFor="totp-setup-code" className="block text-sm text-ink/70 mb-1.5">Enter the 6-digit code from your app</label>
          <input
            id="totp-setup-code"
            autoComplete="one-time-code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="123456"
            className="w-full rounded-lg border border-border-c bg-[var(--background)] px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </div>
        {error ? (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "Verifying..." : "Confirm & sign in"}
        </button>
        <button type="button" onClick={startOver} className="w-full text-sm text-muted hover:text-ink">
          Start over
        </button>
      </form>
    );
  }

  if (step === "mfa-code") {
    return (
      <form onSubmit={handleMfaCodeSubmit} className="space-y-4">
        <p className="text-sm text-muted">Enter the 6-digit code from your authenticator app.</p>
        <div>
          <label htmlFor="totp-code" className="block text-sm text-ink/70 mb-1.5">Authentication code</label>
          <input
            id="totp-code"
            autoComplete="one-time-code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="123456"
            className="w-full rounded-lg border border-border-c bg-[var(--background)] px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </div>
        {error ? (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "Verifying..." : "Verify & sign in"}
        </button>
        <button type="button" onClick={startOver} className="w-full text-sm text-muted hover:text-ink">
          Start over
        </button>
      </form>
    );
  }

  if (step === "confirm-email") {
    return (
      <form onSubmit={handleConfirmEmailSubmit} className="space-y-4">
        <p className="text-sm text-muted">
          Your email isn&apos;t verified yet. {resent ? "We sent a new code to" : "Enter the code we emailed to"}{" "}
          <span className="font-medium text-ink">{email.trim()}</span>.
        </p>
        <div>
          <label htmlFor="signin-confirm-code" className="block text-sm text-ink/70 mb-1.5">Verification code</label>
          <input
            id="signin-confirm-code"
            autoComplete="one-time-code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="123456"
            className="w-full rounded-lg border border-border-c bg-[var(--background)] px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </div>
        {error ? (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "Verifying..." : "Verify & sign in"}
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={() => run(async () => (await sendEmailCode(), "next-step" as const), "Couldn't send a code.")}
          className="w-full text-sm text-muted hover:text-ink disabled:opacity-50"
        >
          Send another code
        </button>
        <button type="button" onClick={startOver} className="w-full text-sm text-muted hover:text-ink">
          Start over
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleCredentialsSubmit} className="space-y-4">
      <div>
        <label htmlFor="signin-email" className="block text-sm text-ink/70 mb-1.5">Email</label>
        <input
          id="signin-email"
          autoComplete="email"
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-border-c bg-[var(--background)] px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
        />
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between text-sm">
          <label htmlFor="signin-password" className="text-ink/70">Password</label>
          <Link href="/reset-password" className="font-medium text-brand hover:underline">
            Forgot password?
          </Link>
        </div>
        <input
          id="signin-password"
          autoComplete="current-password"
          required
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-border-c bg-[var(--background)] px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
        />
      </div>
      {error ? (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        ) : null}
      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Signing in..." : "Sign in"}
      </button>
      <p className="text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link href="/sign-up" className="font-medium text-brand hover:underline">
          Sign up
        </Link>
      </p>
    </form>
  );
}
