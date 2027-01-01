import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { summarizeReviews } from "@/lib/ratings";
import { RatingBreakdownCard } from "@/components/RatingBreakdown";
import { ReviewForm } from "@/components/ReviewForm";
import { ReviewList } from "@/components/ReviewList";
import { Badge } from "@/components/Badge";
import { StarRating } from "@/components/StarRating";
import { PROGRAM_CATEGORY_LABELS, type ProgramCategory } from "@/lib/categories";
import { getSessionUser, isCognitoConfigured } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/universities/[slug]/[programSlug]">) {
  const { slug, programSlug } = await params;
  const program = await prisma.program.findFirst({
    where: { slug: programSlug, university: { slug } },
    select: { name: true, description: true, university: { select: { shortName: true } } },
  });
  return {
    title: `${program ? `${program.name} at ${program.university.shortName}` : "Not found"} | Rate My University`,
    description: program?.description,
  };
}

export default async function ProgramPage({ params }: PageProps<"/universities/[slug]/[programSlug]">) {
  const { slug, programSlug } = await params;

  const [university, sessionUser] = await Promise.all([
    prisma.university.findUnique({ where: { slug } }),
    isCognitoConfigured() ? getSessionUser() : Promise.resolve(null),
  ]);
  if (!university) notFound();

  const program = await prisma.program.findFirst({
    where: { universityId: university.id, slug: programSlug },
    include: { reviews: { orderBy: { createdAt: "desc" } } },
  });
  if (!program) notFound();

  const summary = summarizeReviews(program.reviews);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-8">
      <p className="text-sm text-muted">
        <Link href="/universities" className="hover:text-brand">
          Universities
        </Link>{" "}
        /{" "}
        <Link href={`/universities/${university.slug}`} className="hover:text-brand">
          {university.name}
        </Link>{" "}
        / {program.name}
      </p>

      <div className="rounded-2xl bg-navy p-8 text-white sm:p-10">
        <div className="flex flex-wrap gap-2">
          <Badge variant="dark">{PROGRAM_CATEGORY_LABELS[program.category as ProgramCategory] ?? program.category}</Badge>
          {program.hasCoop ? <Badge variant="brand">Co-op available</Badge> : null}
        </div>
        <h1 className="mt-4 font-serif text-4xl">{program.name}</h1>
        <p className="mt-2 text-sm text-white/60">
          at{" "}
          <Link href={`/universities/${university.slug}`} className="underline hover:text-white">
            {university.name}
          </Link>
        </p>
        <p className="mt-4 max-w-3xl text-white/80">{program.description}</p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
            <StarRating value={summary.count > 0 ? summary.overall : 0} />
            <span className="font-semibold">{summary.count > 0 ? summary.overall.toFixed(1) : "-"}</span>
            <span className="text-white/60">
              · {summary.count} review{summary.count === 1 ? "" : "s"}
            </span>
          </span>
          <a
            href="#write-review"
            className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-on-brand transition-opacity hover:opacity-90"
          >
            Write a review
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border-c bg-card p-5">
          <h2 className="font-serif text-lg text-ink mb-4">Program details</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted">Category</dt>
              <dd className="font-semibold text-ink">
                {PROGRAM_CATEGORY_LABELS[program.category as ProgramCategory] ?? program.category}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Co-op</dt>
              <dd className="font-semibold text-teal-dark">{program.hasCoop ? "Yes" : "No"}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Offered at</dt>
              <dd className="font-semibold text-ink">{university.name}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Campus</dt>
              <dd className="font-semibold text-ink">
                {university.setting} · {university.sizeCategory} school
              </dd>
            </div>
          </dl>
        </div>

        <RatingBreakdownCard breakdown={summary} color="var(--color-teal)" />
      </div>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl text-ink">Student Reviews</h2>
          <span className="text-sm text-muted">
            {summary.count} review{summary.count === 1 ? "" : "s"}
          </span>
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

      <ReviewForm
        universityId={university.id}
        programId={program.id}
        subtitle={`Reviewing ${program.name} at ${university.name}.`}
        requireSignIn={isCognitoConfigured() && !sessionUser}
      />
    </div>
  );
}
