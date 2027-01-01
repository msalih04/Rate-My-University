import { StarRating } from "@/components/StarRating";
import { Badge } from "@/components/Badge";

export type ReviewItem = {
  id: string;
  authorName: string;
  studentStatus: string;
  overallRating: number;
  comment: string;
  createdAt: Date;
  programName?: string;
};

export function ReviewList({ reviews }: { reviews: ReviewItem[] }) {
  if (reviews.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border-c p-6 text-center text-sm text-muted">
        No reviews yet. Be the first to share your experience.
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {reviews.map((r) => (
        <li
          key={r.id}
          id={`review-${r.id}`}
          className="scroll-mt-24 rounded-2xl border border-border-c bg-card p-5 [overflow-wrap:anywhere] target:border-brand target:ring-2 target:ring-brand/30"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span dir="auto" className="font-medium text-sm text-ink">
                {r.authorName}
              </span>
              <Badge variant="outline">{r.studentStatus}</Badge>
              {r.programName ? <Badge variant="brand-soft">{r.programName}</Badge> : null}
            </div>
            <StarRating value={r.overallRating} size="text-sm" />
          </div>
          <p dir="auto" className="mt-3 whitespace-pre-line text-sm text-ink/80">{r.comment}</p>
          <p className="mt-2 text-xs text-muted">
            {r.createdAt.toLocaleDateString("en-CA", {
              year: "numeric",
              month: "short",
              day: "numeric",
              timeZone: "America/Toronto",
            })}
          </p>
        </li>
      ))}
    </ul>
  );
}
