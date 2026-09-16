"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { STUDENT_STATUSES } from "@/lib/categories";

const RATING_FIELDS = [
  { key: "overallRating", label: "Overall" },
  { key: "academicsRating", label: "Academics" },
  { key: "campusLifeRating", label: "Campus Life" },
  { key: "careerSupportRating", label: "Career Support" },
  { key: "valueRating", label: "Value for Money" },
] as const;

type RatingKey = (typeof RATING_FIELDS)[number]["key"];

export function ReviewForm({ universityId, programId }: { universityId: string; programId?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ratings, setRatings] = useState<Record<RatingKey, number>>({
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 5,
    careerSupportRating: 5,
    valueRating: 5,
  });
  const [studentStatus, setStudentStatus] = useState<string>(STUDENT_STATUSES[0]);
  const [authorName, setAuthorName] = useState("");
  const [comment, setComment] = useState("");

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
      setComment("");
      setAuthorName("");
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-500 transition-colors"
      >
        Write a review
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-black/10 dark:border-white/10 p-5 space-y-4 bg-white/60 dark:bg-white/5"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Write a review</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sm text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white"
        >
          Cancel
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {RATING_FIELDS.map((field) => (
          <div key={field.key} className="flex items-center justify-between gap-3">
            <label htmlFor={field.key} className="text-sm text-black/70 dark:text-white/70">
              {field.label}
            </label>
            <div className="flex items-center gap-2">
              <input
                id={field.key}
                type="range"
                min={1}
                max={5}
                value={ratings[field.key]}
                onChange={(e) =>
                  setRatings((r) => ({ ...r, [field.key]: Number(e.target.value) }))
                }
                className="accent-indigo-600"
              />
              <span className="w-4 text-sm tabular-nums">{ratings[field.key]}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-black/70 dark:text-white/70 mb-1">Your status</label>
          <select
            value={studentStatus}
            onChange={(e) => setStudentStatus(e.target.value)}
            className="w-full rounded-lg border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
          >
            {STUDENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-black/70 dark:text-white/70 mb-1">
            Name <span className="text-black/40">(optional)</span>
          </label>
          <input
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Anonymous"
            className="w-full rounded-lg border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm text-black/70 dark:text-white/70 mb-1">Your review</label>
        <textarea
          required
          minLength={10}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          placeholder="Share what you liked, what surprised you, and what you'd tell an incoming student..."
          className="w-full rounded-lg border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
        />
      </div>

      {error ? <p className="text-sm text-red-500">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-500 transition-colors disabled:opacity-50"
      >
        {submitting ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
}
