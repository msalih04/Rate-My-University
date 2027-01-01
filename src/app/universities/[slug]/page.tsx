import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { summarizeReviews } from "@/lib/ratings";
import { RatingBreakdownCard } from "@/components/RatingBreakdown";
import { ReviewForm } from "@/components/ReviewForm";
import { ReviewList } from "@/components/ReviewList";
import { Badge } from "@/components/Badge";
import { DotStrength } from "@/components/DotStrength";
import { StarRating } from "@/components/StarRating";
import { PROGRAM_CATEGORY_LABELS, type ProgramCategory } from "@/lib/categories";
import { getSessionUser, isCognitoConfigured } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/universities/[slug]">) {
  const { slug } = await params;
  const university = await prisma.university.findUnique({ where: { slug }, select: { name: true, description: true } });
  return {
    title: `${university?.name ?? "Not found"} | Rate My University`,
    description: university?.description,
  };
}

export default async function UniversityPage({ params }: PageProps<"/universities/[slug]">) {
  const { slug } = await params;

  const [university, sessionUser] = await Promise.all([
    prisma.university.findUnique({
      where: { slug },
      include: {
        programs: { include: { reviews: true }, orderBy: { name: "asc" } },
        reviews: { where: { programId: null }, orderBy: { createdAt: "desc" } },
      },
    }),
    isCognitoConfigured() ? getSessionUser() : Promise.resolve(null),
  ]);

  if (!university) notFound();

  const uniSummary = summarizeReviews(university.reviews);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-8">
      <p className="text-sm text-muted">
        <Link href="/universities" className="hover:text-brand">
          Universities
        </Link>{" "}
        / {university.name}
      </p>

      <div className="rounded-2xl bg-navy p-8 text-white sm:p-10">
        <div className="flex flex-wrap gap-2">
          <Badge variant="dark">{university.setting}</Badge>
          <Badge variant="dark">{university.sizeCategory} school</Badge>
          <Badge variant="dark">{university.studentPopulation.toLocaleString()} students</Badge>
        </div>
        <h1 className="mt-4 font-serif text-4xl">{university.name}</h1>
        <p className="mt-2 text-sm text-white/60">
          {university.city}, {university.province} ·{" "}
          <a href={university.website} target="_blank" rel="noreferrer" className="hover:text-white">
            {university.website.replace(/^https?:\/\//, "")}
          </a>
        </p>
        <p className="mt-4 max-w-3xl text-white/80">{university.description}</p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
            <StarRating value={uniSummary.count > 0 ? uniSummary.overall : 0} />
            <span className="font-semibold">{uniSummary.count > 0 ? uniSummary.overall.toFixed(1) : "-"}</span>
            <span className="text-white/60">
              · {uniSummary.count} review{uniSummary.count === 1 ? "" : "s"}
            </span>
          </span>
          <a
            href="#write-review"
            className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-on-brand transition-opacity hover:opacity-90"
          >
            Write a review
          </a>
          <a href={university.website} target="_blank" rel="noreferrer" className="text-sm text-white/70 hover:text-white">
            Visit website ↗
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border-c bg-card p-5">
          <h2 className="font-serif text-lg text-ink mb-4">At a glance</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted">Avg. tuition (CAD/yr)</dt>
              <dd className="font-semibold text-ink">${university.avgTuitionCAD.toLocaleString()}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Student population</dt>
              <dd className="font-semibold text-ink">{university.studentPopulation.toLocaleString()}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Co-op strength</dt>
              <dd>
                <DotStrength value={university.coopStrength} />
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Research intensity</dt>
              <dd>
                <DotStrength value={university.researchIntensity} />
              </dd>
            </div>
          </dl>
        </div>

        <RatingBreakdownCard breakdown={uniSummary} />
      </div>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl text-ink">Programs at {university.shortName}</h2>
          <span className="text-sm text-muted">
            {university.programs.length} program{university.programs.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {university.programs.map((p) => (
            <Link
              key={p.id}
              href={`/universities/${university.slug}/${p.slug}`}
              className="rounded-2xl border border-border-c bg-card p-5 transition-colors hover:border-brand/40"
            >
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg text-ink">{p.name}</h3>
                {p.hasCoop ? <Badge variant="teal">Co-op</Badge> : null}
              </div>
              <p className="mt-1 text-xs text-muted">{PROGRAM_CATEGORY_LABELS[p.category as ProgramCategory] ?? p.category}</p>
              <p className="mt-2 text-sm text-ink/70">{p.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl text-ink">Student Reviews</h2>
          <span className="text-sm text-muted">
            {uniSummary.count} review{uniSummary.count === 1 ? "" : "s"}
          </span>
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

      <ReviewForm universityId={university.id} requireSignIn={isCognitoConfigured() && !sessionUser} />
    </div>
  );
}
