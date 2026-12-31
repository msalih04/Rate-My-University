"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { STUDENT_STATUSES } from "@/lib/categories";
import { StarRatingInput } from "@/components/StarRating";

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
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
  });
  const [studentStatus, setStudentStatus] = useState<string>(STUDENT_STATUSES[0]);
  const [authorName, setAuthorName] = useState("");
  const [comment, setComment] = useState("");

  // Once the refreshed list contains the new review, jump to it.
  useEffect(() => {
    if (postedId && !refreshing) window.location.hash = `review-${postedId}`;
  }, [postedId, refreshing]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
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
          authorName: authorName.trim() || undefined,
          comment: comment.trim(),
          ...ratings,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Something went wrong submitting your review.");
      }
      const { review }: { review: { id: string } } = await res.json();
      startRefresh(() => {
        setPostedId(review.id);
        router.refresh();
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  if (postedId) {
    return (
      <div id="write-review" className="rounded-2xl border border-border-c bg-card p-6 text-center scroll-mt-24">
        <h3 className="font-serif text-xl text-ink">Thanks, your review is live!</h3>
        <a href={`#review-${postedId}`} className="mt-2 inline-block text-sm font-medium text-brand hover:underline">
          See your review
        </a>
      </div>
    );
  }

  if (requireSignIn) {
    return (
      <div id="write-review" className="rounded-2xl border border-border-c bg-card p-6 text-center scroll-mt-24">
        <h3 className="font-serif text-xl text-ink">Write a Review</h3>
        <p className="mt-2 text-sm text-muted">
          Sign in with a verified, two-factor-protected account to write a review. This keeps ratings honest.
        </p>
        <div className="mt-4 flex items-center justify-center gap-3">
          <Link
            href={`/sign-in?next=${encodeURIComponent(pathname)}`}
            className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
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
        <h3 className="font-serif text-xl text-ink">Write a Review</h3>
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
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Anonymous"
            className="w-full rounded-lg border border-border-c bg-[var(--background)] px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm text-ink/70 mb-1.5">Student status</label>
          <div className="flex flex-wrap gap-2">
            {STUDENT_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={studentStatus === s}
                onClick={() => setStudentStatus(s)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  studentStatus === s
                    ? "border-brand bg-brand text-white"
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
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          placeholder="Share your experience..."
          className="w-full rounded-lg border border-border-c bg-[var(--background)] px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
        />
      </div>

      {error ? <p className="text-sm text-red-500">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Posting..." : "Post Review"}
      </button>
    </form>
  );
}
