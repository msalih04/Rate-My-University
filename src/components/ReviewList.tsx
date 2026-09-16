import { StarRating } from "@/components/StarRating";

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
    return <p className="text-sm text-black/50 dark:text-white/50">No reviews yet.</p>;
  }

  return (
    <ul className="space-y-4">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-xl border border-black/10 dark:border-white/10 p-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">{r.authorName}</span>
              <span className="text-xs text-black/50 dark:text-white/50">· {r.studentStatus}</span>
              {r.programName ? (
                <span className="text-xs rounded-full bg-black/5 dark:bg-white/10 px-2 py-0.5">
                  {r.programName}
                </span>
              ) : null}
            </div>
            <StarRating value={r.overallRating} size="text-sm" />
          </div>
          <p className="mt-2 text-sm text-black/80 dark:text-white/80">{r.comment}</p>
          <p className="mt-1 text-xs text-black/40 dark:text-white/40">
            {r.createdAt.toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" })}
          </p>
        </li>
      ))}
    </ul>
  );
}
