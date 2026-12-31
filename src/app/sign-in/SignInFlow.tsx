"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { CognitoUser, CognitoUserSession } from "amazon-cognito-identity-js";
import {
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
  });
  if (!res.ok) throw new Error("Signed in, but couldn't start your session. Please try again.");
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
    setSecret(null);
    setQrDataUrl(null);
    setError(null);
  }

  async function submitCredentials() {
    setError(null);
    setSubmitting(true);
    try {
      const result = await signIn(email.trim(), password);
      if (result.status === "SUCCESS") {
        await establishServerSession(result.session, next);
        return;
      }
      if (result.status === "MFA_SETUP_REQUIRED") {
        setPendingUser(result.user);
        const secretCode = await beginMfaSetup(result.user);
        setSecret(secretCode);
        setStep("mfa-setup");
        return;
      }
      setPendingUser(result.user);
      setStep("mfa-code");
    } catch (err) {
      if (err instanceof Error && err.name === "UserNotConfirmedException") {
        setStep("confirm-email");
        await resendConfirmationCode(email.trim()).catch((resendErr: Error) => setError(resendErr.message));
        return;
      }
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCredentialsSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitCredentials();
  }

  async function handleConfirmEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await confirmSignUp(email.trim(), code.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code didn't work.");
      setSubmitting(false);
      return;
    }
    setCode("");
    await submitCredentials();
  }

  async function handleMfaSetupSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pendingUser) return;
    setError(null);
    setSubmitting(true);
    try {
      const session = await confirmMfaSetup(pendingUser, code.trim());
      await establishServerSession(session, next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code didn't work.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleMfaCodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pendingUser) return;
    setError(null);
    setSubmitting(true);
    try {
      const session = await submitMfaCode(pendingUser, code.trim());
      await establishServerSession(session, next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code didn't work.");
    } finally {
      setSubmitting(false);
    }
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
            Can&apos;t scan? Enter this code manually: <span className="font-mono text-ink">{secret}</span>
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
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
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
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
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
          Your email isn&apos;t verified yet. We sent a new code to{" "}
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
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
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
      {error ? <p className="text-sm text-red-500">{error}</p> : null}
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
