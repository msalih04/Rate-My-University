import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { summarizeReviews } from "@/lib/ratings";
import { UniversityCard } from "@/components/UniversityCard";

export default async function HomePage() {
  const universities = await prisma.university.findMany({
    include: { programs: true, reviews: { where: { programId: null } } },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-16 pb-12 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
          Rate My <span className="text-indigo-600">University</span>
        </h1>
        <p className="mt-4 text-lg text-black/60 dark:text-white/60 max-w-2xl mx-auto">
          Real student reviews for Ontario universities and their programs — plus an AI recommender
          that finds the school that actually fits you.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/recommend"
            className="rounded-lg bg-indigo-600 text-white px-5 py-3 text-sm font-semibold hover:bg-indigo-500 transition-colors"
          >
            Find my university match
          </Link>
          <Link
            href="/universities"
            className="rounded-lg border border-black/15 dark:border-white/20 px-5 py-3 text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            Browse all schools
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-20">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Popular Ontario Universities</h2>
          <span className="text-sm text-black/50 dark:text-white/50">{universities.length} schools</span>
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
                sizeCategory={u.sizeCategory}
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
