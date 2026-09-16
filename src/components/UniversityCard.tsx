import Link from "next/link";
import { Badge } from "@/components/Badge";

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M12 21s-7-6.1-7-11a7 7 0 1 1 14 0c0 4.9-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export function UniversityCard({
  slug,
  name,
  city,
  setting,
  description,
  overallRating,
  reviewCount,
  programCount,
}: {
  slug: string;
  name: string;
  city: string;
  setting: string;
  description: string;
  overallRating: number | null;
  reviewCount: number;
  programCount: number;
}) {
  return (
    <Link
      href={`/universities/${slug}`}
      className="group flex flex-col gap-3 rounded-2xl border border-border-c bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-navy/5"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-serif text-lg text-ink">{name}</h3>
        {overallRating ? (
          <Badge variant="brand-soft" className="shrink-0 gap-1">
            <span className="text-brand">★</span> {overallRating.toFixed(1)}
          </Badge>
        ) : (
          <Badge variant="outline" className="shrink-0">
            New
          </Badge>
        )}
      </div>
      <p className="flex items-center gap-1.5 text-sm text-muted">
        <PinIcon />
        {city}, ON · {setting}
      </p>
      <p className="text-sm text-ink/70 line-clamp-2">{description}</p>
      <div className="mt-auto flex items-center justify-between border-t border-border-c pt-3 text-xs text-muted">
        <span>
          {programCount} program{programCount === 1 ? "" : "s"}
          {reviewCount > 0 ? ` · ${reviewCount} review${reviewCount === 1 ? "" : "s"}` : ""}
        </span>
        <span className="font-semibold text-brand transition-transform group-hover:translate-x-0.5">View →</span>
      </div>
    </Link>
  );
}
