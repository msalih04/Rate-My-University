"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cleanCode, signUp, confirmSignUp, resendConfirmationCode } from "@/lib/cognitoClient";

type Step = "details" | "confirm";

export function SignUpFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("details");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  async function handleDetailsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    setSubmitting(true);
    try {
      await signUp(email.trim(), password);
      setStep("confirm");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await confirmSignUp(email.trim(), cleanCode(code));
      router.push("/sign-in?confirmed=1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code didn't work.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setError(null);
    setResent(false);
    setSubmitting(true);
    try {
      await resendConfirmationCode(email.trim());
      setResent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't resend the code.");
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "confirm") {
    return (
      <form onSubmit={handleConfirmSubmit} className="space-y-4">
        <p className="text-sm text-muted">
          We sent a verification code to <span className="font-medium text-ink">{email}</span>. Enter it below.
        </p>
        <div>
          <label htmlFor="signup-code" className="block text-sm text-ink/70 mb-1.5">
            Verification code
          </label>
          <input
            id="signup-code"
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
        {resent ? <p className="text-sm text-teal-dark">Code resent, check your inbox.</p> : null}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-on-brand transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "Verifying..." : "Verify email"}
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={handleResend}
          className="w-full text-sm text-muted hover:text-ink disabled:opacity-50"
        >
          Resend code
        </button>
        <button
          type="button"
          onClick={() => {
            setStep("details");
            setCode("");
            setError(null);
          }}
          className="w-full text-sm text-muted hover:text-ink"
        >
          Use a different email
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleDetailsSubmit} className="space-y-4">
      <div>
        <label htmlFor="signup-email" className="block text-sm text-ink/70 mb-1.5">
          Email
        </label>
        <input
          id="signup-email"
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
        <label htmlFor="signup-password" className="block text-sm text-ink/70 mb-1.5">
          Password
        </label>
        <input
          id="signup-password"
          autoComplete="new-password"
          required
          type="password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
          className="w-full rounded-lg border border-border-c bg-[var(--background)] px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="signup-confirm" className="block text-sm text-ink/70 mb-1.5">
          Confirm password
        </label>
        <input
          id="signup-confirm"
          autoComplete="new-password"
          required
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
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
        className="w-full rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-on-brand transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Creating account..." : "Create account"}
      </button>
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-medium text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
