import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { summarizeReviews } from "@/lib/ratings";
import { UniversityCard } from "@/components/UniversityCard";

export default async function HomePage() {
  // Without this the page is prerendered at build time, freezing ratings until the next deploy.
  await connection();

  const [universities, programCount, reviewCount] = await Promise.all([
    prisma.university.findMany({
      include: { programs: true, reviews: { where: { programId: null } } },
      orderBy: { name: "asc" },
    }),
    prisma.program.count(),
    prisma.review.count(),
  ]);

  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-16 pb-12 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-4 py-1.5 text-sm font-medium text-brand-dark">
          ★ Built for Ontario students
        </span>
        <h1 className="mt-6 font-serif text-4xl sm:text-6xl leading-tight text-ink">
          Find where you
          <br />
          actually <em className="text-brand italic">belong.</em>
        </h1>
        <p className="mt-6 text-lg text-muted max-w-2xl mx-auto">
          Student reviews of Ontario universities, rated on academics, campus life, career support, and
          value. Then let Compass, our AI recommender, match you to the right school in under two minutes.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/recommend"
            className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Find my match →
          </Link>
          <Link
            href="/universities"
            className="rounded-full border border-border-c bg-card px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-card-muted"
          >
            Browse all schools
          </Link>
        </div>

        <div className="mt-14 grid grid-cols-3 divide-x divide-border-c border-y border-border-c py-6 max-w-lg mx-auto">
          <div>
            <p className="font-serif text-3xl text-ink">{universities.length}</p>
            <p className="mt-1 text-xs text-muted">Ontario schools</p>
          </div>
          <div>
            <p className="font-serif text-3xl text-ink">{programCount}</p>
            <p className="mt-1 text-xs text-muted">programs reviewed</p>
          </div>
          <div>
            <p className="font-serif text-3xl text-ink">{reviewCount}</p>
            <p className="mt-1 text-xs text-muted">student reviews</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-20 pt-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-2xl text-ink">Popular Ontario Universities</h2>
          <span className="text-sm text-muted">{universities.length} schools</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {universities.map((u) => {
            const summary = summarizeReviews(u.reviews);
            return (
              <UniversityCard
                key={u.id}
                slug={u.slug}
                name={u.name}
                city={u.city}
                setting={u.setting}
                description={u.description}
                overallRating={summary.count > 0 ? summary.overall : null}
                reviewCount={summary.count}
                programCount={u.programs.length}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
}
