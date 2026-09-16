import Link from "next/link";
import { StarRating } from "@/components/StarRating";

export function UniversityCard({
  slug,
  name,
  city,
  setting,
  sizeCategory,
  description,
  overallRating,
  reviewCount,
  programCount,
}: {
  slug: string;
  name: string;
  city: string;
  setting: string;
  sizeCategory: string;
  description: string;
  overallRating: number | null;
  reviewCount: number;
  programCount: number;
}) {
  return (
    <Link
      href={`/universities/${slug}`}
      className="group flex flex-col gap-3 rounded-2xl border border-black/10 dark:border-white/10 p-5 hover:border-indigo-400 hover:shadow-md transition-all bg-white/60 dark:bg-white/5"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-lg group-hover:text-indigo-600 transition-colors">{name}</h3>
        {overallRating ? (
          <span className="shrink-0 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-xs font-semibold px-2 py-1">
            {overallRating.toFixed(1)} / 5
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-black/5 dark:bg-white/10 text-black/50 dark:text-white/50 text-xs font-semibold px-2 py-1">
            No ratings
          </span>
        )}
      </div>
      <p className="text-sm text-black/60 dark:text-white/60">
        {city} · {setting} · {sizeCategory} school
      </p>
      {overallRating ? <StarRating value={overallRating} /> : null}
      <p className="text-sm text-black/70 dark:text-white/70 line-clamp-3">{description}</p>
      <p className="text-xs text-black/50 dark:text-white/50 mt-auto pt-2">
        {programCount} program{programCount === 1 ? "" : "s"} · {reviewCount} review{reviewCount === 1 ? "" : "s"}
      </p>
    </Link>
  );
}
