import type { RatingBreakdown } from "@/lib/ratings";

const ROWS: { key: keyof Omit<RatingBreakdown, "count">; label: string }[] = [
  { key: "overall", label: "Overall" },
  { key: "academics", label: "Academics" },
  { key: "campusLife", label: "Campus Life" },
  { key: "careerSupport", label: "Career Support" },
  { key: "value", label: "Value for Money" },
];

export function RatingBreakdownCard({ breakdown }: { breakdown: RatingBreakdown }) {
  if (breakdown.count === 0) {
    return (
      <div className="rounded-xl border border-black/10 dark:border-white/10 p-4 text-sm text-black/60 dark:text-white/60">
        No reviews yet — be the first to share your experience.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-black/10 dark:border-white/10 p-4 space-y-3">
      <p className="text-xs uppercase tracking-wide text-black/50 dark:text-white/50">
        Based on {breakdown.count} review{breakdown.count === 1 ? "" : "s"}
      </p>
      {ROWS.map((row) => (
        <div key={row.key} className="flex items-center gap-3 text-sm">
          <span className="w-32 shrink-0 text-black/70 dark:text-white/70">{row.label}</span>
          <div className="flex-1 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-500"
              style={{ width: `${(breakdown[row.key] / 5) * 100}%` }}
            />
          </div>
          <span className="w-8 text-right font-medium tabular-nums">{breakdown[row.key].toFixed(1)}</span>
        </div>
      ))}
    </div>
  );
}
