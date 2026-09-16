import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { summarizeReviews } from "@/lib/ratings";
import { RatingBreakdownCard } from "@/components/RatingBreakdown";
import { ReviewForm } from "@/components/ReviewForm";
import { ReviewList } from "@/components/ReviewList";
import { PROGRAM_CATEGORY_LABELS, type ProgramCategory } from "@/lib/categories";

export default async function ProgramPage({ params }: PageProps<"/universities/[slug]/[programSlug]">) {
  const { slug, programSlug } = await params;

  const university = await prisma.university.findUnique({ where: { slug } });
  if (!university) notFound();

  const program = await prisma.program.findFirst({
    where: { universityId: university.id, slug: programSlug },
    include: { reviews: { orderBy: { createdAt: "desc" } } },
  });
  if (!program) notFound();

  const summary = summarizeReviews(program.reviews);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-10">
      <div>
        <Link href={`/universities/${university.slug}`} className="text-sm text-indigo-600 hover:underline">
          ← {university.name}
        </Link>
        <h1 className="text-3xl font-bold mt-3">{program.name}</h1>
        <p className="text-black/60 dark:text-white/60 mt-1">
          {university.name} · {PROGRAM_CATEGORY_LABELS[program.category as ProgramCategory] ?? program.category}
          {program.hasCoop ? " · Co-op available" : ""}
        </p>
        <p className="mt-4 text-black/80 dark:text-white/80 max-w-3xl">{program.description}</p>
      </div>

      <section>
        <h2 className="font-semibold mb-3">Program Ratings</h2>
        <RatingBreakdownCard breakdown={summary} />
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">
            Student Reviews <span className="text-black/40 font-normal">({summary.count})</span>
          </h2>
          <ReviewForm universityId={university.id} programId={program.id} />
        </div>
        <ReviewList
          reviews={program.reviews.map((r) => ({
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
