import Link from "next/link";
import { Badge } from "@/components/Badge";
import { DotStrength } from "@/components/DotStrength";

export function UniversityListRow({
  slug,
  name,
  city,
  setting,
  sizeCategory,
  studentPopulation,
  description,
  overallRating,
  reviewCount,
  avgTuitionCAD,
  coopStrength,
  matchedPrograms,
}: {
  slug: string;
  name: string;
  city: string;
  setting: string;
  sizeCategory: string;
  studentPopulation: number;
  description: string;
  overallRating: number | null;
  reviewCount: number;
  avgTuitionCAD: number;
  coopStrength: number;
  matchedPrograms: string[];
}) {
  return (
    <Link
      href={`/universities/${slug}`}
      className="group flex flex-col gap-4 rounded-2xl border border-border-c bg-card p-5 transition-colors hover:border-brand/40 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-serif text-lg text-ink">{name}</h3>
          <Badge variant="teal">{setting}</Badge>
        </div>
        <p className="mt-1 text-sm text-muted">
          {city}, ON · {sizeCategory} school · {Math.round(studentPopulation / 1000)}k students
        </p>
        <p className="mt-1 text-sm text-ink/70">{description}</p>
        {matchedPrograms.length > 0 ? (
          <p className="mt-1 text-sm font-medium text-teal-dark">Programs: {matchedPrograms.join(", ")}</p>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-6 sm:gap-8">
        <div className="text-center">
          <p className="flex items-center justify-center gap-1 font-serif text-lg text-brand">
            {overallRating ? (
              <>
                <span>★</span> {overallRating.toFixed(1)}
              </>
            ) : (
              <span className="text-sm text-muted">-</span>
            )}
          </p>
          <p className="text-[11px] text-muted">
            {reviewCount} review{reviewCount === 1 ? "" : "s"}
          </p>
        </div>
        <div className="text-center">
          <p className="font-semibold text-ink">${avgTuitionCAD.toLocaleString()}</p>
          <p className="text-[11px] text-muted">avg tuition</p>
        </div>
        <div className="text-center">
          <DotStrength value={coopStrength} />
          <p className="mt-1 text-[11px] text-muted">co-op strength</p>
        </div>
        <span className="text-brand transition-transform group-hover:translate-x-0.5">→</span>
      </div>
    </Link>
  );
}
