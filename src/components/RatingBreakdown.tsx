import type { RatingBreakdown } from "@/lib/ratings";
import { RatingRadar } from "@/components/RatingRadar";

export function RatingBreakdownCard({
  breakdown,
  color = "var(--color-brand)",
}: {
  breakdown: RatingBreakdown;
  color?: string;
}) {
  return (
    <div className="rounded-2xl border border-border-c bg-card p-5">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-serif text-lg text-ink">Rating breakdown</h3>
        <span className="text-xs text-muted">
          {breakdown.count} review{breakdown.count === 1 ? "" : "s"}
        </span>
      </div>
      {breakdown.count === 0 ? (
        <p className="py-8 text-center text-sm text-muted">No reviews yet — be the first to share your experience.</p>
      ) : (
        <RatingRadar breakdown={breakdown} color={color} />
      )}
    </div>
  );
}
