"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  cleanCode,
  confirmPasswordReset,
  confirmSignUp,
  requestPasswordReset,
  resendConfirmationCode,
} from "@/lib/cognitoClient";

type Step = "request" | "verify-email" | "confirm";

const INPUT_CLASS =
  "w-full rounded-lg border border-border-c bg-[var(--background)] px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none";
const BUTTON_CLASS =
  "w-full rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-on-brand transition-opacity hover:opacity-90 disabled:opacity-50";

export function ResetPasswordFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRequestSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if ((await requestPasswordReset(email.trim())) === "verify-first") {
        await resendConfirmationCode(email.trim());
        setStep("verify-email");
      } else {
        setStep("confirm");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send the code.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifySubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await confirmSignUp(email.trim(), cleanCode(code));
      setCode("");
      await requestPasswordReset(email.trim());
      setStep("confirm");
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code didn't work.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    setSubmitting(true);
    try {
      await confirmPasswordReset(email.trim(), cleanCode(code), password);
      router.push("/sign-in?reset=1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't reset your password.");
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "verify-email") {
    return (
      <form onSubmit={handleVerifySubmit} className="space-y-4">
        <p className="text-sm text-muted">
          <span className="font-medium text-ink">{email.trim()}</span> was never verified, so let&apos;s do that first. We
          emailed you a verification code. After this you&apos;ll get a second code to reset your password.
        </p>
        <div>
          <label htmlFor="verify-code" className="block text-sm text-ink/70 mb-1.5">
            Verification code
          </label>
          <input
            id="verify-code"
            required
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="123456"
            className={INPUT_CLASS}
          />
        </div>
        {error ? (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        ) : null}
        <button type="submit" disabled={submitting} className={BUTTON_CLASS}>
          {submitting ? "Verifying..." : "Verify email"}
        </button>
      </form>
    );
  }

  if (step === "confirm") {
    return (
      <form onSubmit={handleConfirmSubmit} className="space-y-4">
        <p className="text-sm text-muted">
          If <span className="font-medium text-ink">{email.trim()}</span> has an account, a reset code is on its way.
        </p>
        <div>
          <label htmlFor="reset-code" className="block text-sm text-ink/70 mb-1.5">
            Reset code
          </label>
          <input
            id="reset-code"
            required
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="123456"
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="reset-password" className="block text-sm text-ink/70 mb-1.5">
            New password
          </label>
          <input
            id="reset-password"
            required
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="reset-confirm" className="block text-sm text-ink/70 mb-1.5">
            Confirm new password
          </label>
          <input
            id="reset-confirm"
            required
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        {error ? (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        ) : null}
        <button type="submit" disabled={submitting} className={BUTTON_CLASS}>
          {submitting ? "Saving..." : "Set new password"}
        </button>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setStep("request");
          }}
          className="w-full text-sm text-muted hover:text-ink"
        >
          Send a new code
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleRequestSubmit} className="space-y-4">
      <div>
        <label htmlFor="reset-email" className="block text-sm text-ink/70 mb-1.5">
          Email
        </label>
        <input
          id="reset-email"
          required
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className={INPUT_CLASS}
        />
      </div>
      {error ? (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        ) : null}
      <button type="submit" disabled={submitting} className={BUTTON_CLASS}>
        {submitting ? "Sending..." : "Email me a code"}
      </button>
      <p className="text-center text-sm text-muted">
        <Link href="/sign-in" className="font-medium text-brand hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
