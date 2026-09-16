import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { summarizeReviews } from "@/lib/ratings";
import { RatingBreakdownCard } from "@/components/RatingBreakdown";
import { ReviewForm } from "@/components/ReviewForm";
import { ReviewList } from "@/components/ReviewList";
import { PROGRAM_CATEGORY_LABELS, type ProgramCategory } from "@/lib/categories";

export default async function UniversityPage({ params }: PageProps<"/universities/[slug]">) {
  const { slug } = await params;

  const university = await prisma.university.findUnique({
    where: { slug },
    include: {
      programs: { include: { reviews: true }, orderBy: { name: "asc" } },
      reviews: { where: { programId: null }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!university) notFound();

  const uniSummary = summarizeReviews(university.reviews);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-10">
      <div>
        <Link href="/universities" className="text-sm text-indigo-600 hover:underline">
          ← All universities
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{university.name}</h1>
            <p className="text-black/60 dark:text-white/60 mt-1">
              {university.city}, {university.province} · {university.setting} · {university.sizeCategory} school ·{" "}
              {university.studentPopulation.toLocaleString()} students
            </p>
          </div>
          <a
            href={university.website}
            target="_blank"
            rel="noreferrer"
            className="text-sm rounded-lg border border-black/15 dark:border-white/20 px-4 py-2 hover:bg-black/5 dark:hover:bg-white/10"
          >
            Visit website ↗
          </a>
        </div>
        <p className="mt-4 text-black/80 dark:text-white/80 max-w-3xl">{university.description}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-black/5 dark:bg-white/10 px-3 py-1">
            ~${university.avgTuitionCAD.toLocaleString()} CAD/yr tuition
          </span>
          <span className="rounded-full bg-black/5 dark:bg-white/10 px-3 py-1">Co-op strength {university.coopStrength}/5</span>
          <span className="rounded-full bg-black/5 dark:bg-white/10 px-3 py-1">
            Research intensity {university.researchIntensity}/5
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section>
          <h2 className="font-semibold mb-3">Overall Ratings</h2>
          <RatingBreakdownCard breakdown={uniSummary} />
        </section>

        <section>
          <h2 className="font-semibold mb-3">Programs</h2>
          <div className="grid grid-cols-1 gap-2">
            {university.programs.map((p) => {
              const pSummary = summarizeReviews(p.reviews);
              return (
                <Link
                  key={p.id}
                  href={`/universities/${university.slug}/${p.slug}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-black/10 dark:border-white/10 px-4 py-3 hover:border-indigo-400 transition-colors"
                >
                  <div>
                    <p className="font-medium text-sm">{p.name}</p>
                    <p className="text-xs text-black/50 dark:text-white/50">
                      {PROGRAM_CATEGORY_LABELS[p.category as ProgramCategory] ?? p.category}
                      {p.hasCoop ? " · Co-op available" : ""}
                    </p>
                  </div>
                  <span className="text-sm font-semibold shrink-0">
                    {pSummary.count > 0 ? `${pSummary.overall.toFixed(1)}/5` : "—"}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">
            Student Reviews <span className="text-black/40 font-normal">({uniSummary.count})</span>
          </h2>
          <ReviewForm universityId={university.id} />
        </div>
        <ReviewList
          reviews={university.reviews.map((r) => ({
            id: r.id,
            authorName: r.authorName,
            studentStatus: r.studentStatus,
            overallRating: r.overallRating,
            comment: r.comment,
            createdAt: r.createdAt,
          }))}
        />
      </section>
    </div>
  );
}
