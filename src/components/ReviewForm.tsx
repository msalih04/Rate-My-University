"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { STUDENT_STATUSES } from "@/lib/categories";
import { StarRatingInput } from "@/components/StarRating";
import { useHydrated } from "@/lib/useHydrated";

const RATING_FIELDS = [
  { key: "overallRating", label: "Overall" },
  { key: "academicsRating", label: "Academics" },
  { key: "campusLifeRating", label: "Campus Life" },
  { key: "careerSupportRating", label: "Career Support" },
  { key: "valueRating", label: "Value for Money" },
] as const;

type RatingKey = (typeof RATING_FIELDS)[number]["key"];

export function ReviewForm({
  universityId,
  programId,
  subtitle,
  requireSignIn = false,
}: {
  universityId: string;
  programId?: string;
  subtitle?: string;
  /** True when accounts are configured on this deployment and the visitor isn't signed in. */
  requireSignIn?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [postedId, setPostedId] = useState<string | null>(null);
  const [refreshing, startRefresh] = useTransition();
  const [ratings, setRatings] = useState<Record<RatingKey, number>>({
    overallRating: 0,
    academicsRating: 0,
    campusLifeRating: 0,
    careerSupportRating: 0,
    valueRating: 0,
  });
  const [studentStatus, setStudentStatus] = useState<string | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const hydrated = useHydrated();

  // Once the refreshed list contains the new review, jump to it.
  useEffect(() => {
    if (postedId && !refreshing) window.location.hash = `review-${postedId}`;
  }, [postedId, refreshing]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSignedOut(false);
    if (!studentStatus) return setError("Please choose your student status.");
    const unrated = RATING_FIELDS.find((field) => ratings[field.key] === 0);
    if (unrated) return setError(`Please rate ${unrated.label}.`);

    // Read from the form itself, so text typed before the page finished loading isn't lost.
    const form = new FormData(e.currentTarget);
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          universityId,
          programId,
          studentStatus,
          authorName: form.get("authorName"),
          comment: form.get("comment"),
          ...ratings,
        }),
      });
      const body: { review?: { id: string }; error?: string } | null = await res.json().catch(() => null);
      const review = body?.review;
      if (!res.ok || !review) {
        setSignedOut(res.status === 401);
        setError(body?.error ?? "Something went wrong posting your review. Please try again.");
        return;
      }
      startRefresh(() => {
        setPostedId(review.id);
        router.refresh();
      });
    } catch {
      setError("Couldn't post your review. Check your connection and try again. Your text is still here.");
    } finally {
      setSubmitting(false);
    }
  }

  if (postedId) {
    return (
      <div id="write-review" className="rounded-2xl border border-border-c bg-card p-6 text-center scroll-mt-24">
        <h2 className="font-serif text-xl text-ink">Thanks, your review is live!</h2>
        <a href={`#review-${postedId}`} className="mt-2 inline-block text-sm font-medium text-brand hover:underline">
          See your review
        </a>
      </div>
    );
  }

  if (requireSignIn) {
    return (
      <div id="write-review" className="rounded-2xl border border-border-c bg-card p-6 text-center scroll-mt-24">
        <h2 className="font-serif text-xl text-ink">Write a Review</h2>
        <p className="mt-2 text-sm text-muted">
          Sign in with a verified, two-factor-protected account to write a review. This keeps ratings honest.
        </p>
        <div className="mt-4 flex items-center justify-center gap-3">
          <Link
            href={`/sign-in?next=${encodeURIComponent(pathname)}`}
            className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-on-brand transition-opacity hover:opacity-90"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="rounded-full border border-border-c px-5 py-2 text-sm font-semibold text-ink hover:bg-card-muted transition-colors"
          >
            Create account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      id="write-review"
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border-c bg-card p-6 space-y-6 scroll-mt-24"
    >
      <div>
        <h2 className="font-serif text-xl text-ink">Write a Review</h2>
        <p className="mt-1 text-sm text-muted">{subtitle ?? "Share your experience to help other students choose."}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="review-name" className="block text-sm text-ink/70 mb-1.5">
            Display name <span className="text-muted">(optional)</span>
          </label>
          <input
            id="review-name"
            maxLength={60}
            name="authorName"
            placeholder="Anonymous"
            className="w-full rounded-lg border border-border-c bg-[var(--background)] px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </div>
        <div>
          <p id="review-status" className="block text-sm text-ink/70 mb-1.5">
            Student status
          </p>
          <div role="group" aria-labelledby="review-status" className="flex flex-wrap gap-2">
            {STUDENT_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={studentStatus === s}
                onClick={() => setStudentStatus(s)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  studentStatus === s
                    ? "border-brand bg-brand text-on-brand"
                    : "border-border-c bg-[var(--background)] text-ink hover:border-brand/40"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {RATING_FIELDS.map((field) => (
          <div key={field.key} className="flex items-center justify-between gap-3">
            <span className="text-sm text-ink/80">{field.label}</span>
            <StarRatingInput
              label={field.label}
              value={ratings[field.key]}
              onChange={(n) => setRatings((r) => ({ ...r, [field.key]: n }))}
              size="text-lg"
            />
          </div>
        ))}
      </div>

      <div>
        <label htmlFor="review-comment" className="block text-sm text-ink/70 mb-1.5">
          Your review
        </label>
        <textarea
          id="review-comment"
          required
          minLength={10}
          maxLength={2000}
          name="comment"
          rows={4}
          placeholder="Share your experience..."
          className="w-full rounded-lg border border-border-c bg-[var(--background)] px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-500">
          {error}{" "}
          {signedOut ? (
            <a href="/sign-in" target="_blank" className="font-medium underline">
              Sign in in a new tab, then post again. Your text will stay here.
            </a>
          ) : null}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={!hydrated || submitting || refreshing}
        className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-on-brand transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {submitting || refreshing ? "Posting..." : "Post Review"}
      </button>
    </form>
  );
}
