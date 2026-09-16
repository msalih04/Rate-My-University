import { prisma } from "@/lib/prisma";
import { summarizeReviews } from "@/lib/ratings";
import { UniversitySearch } from "@/components/UniversitySearch";

export const metadata = { title: "Universities | Rate My University" };

export default async function UniversitiesPage() {
  const universities = await prisma.university.findMany({
    include: { programs: true, reviews: { where: { programId: null } } },
    orderBy: { name: "asc" },
  });

  const items = universities.map((u) => {
    const summary = summarizeReviews(u.reviews);
    return {
      slug: u.slug,
      name: u.name,
      city: u.city,
      setting: u.setting,
      sizeCategory: u.sizeCategory,
      description: u.description,
      overallRating: summary.count > 0 ? summary.overall : null,
      reviewCount: summary.count,
      programCount: u.programs.length,
    };
  });

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
      <h1 className="text-3xl font-bold mb-2">Ontario Universities</h1>
      <p className="text-black/60 dark:text-white/60 mb-8">
        Browse ratings and reviews for popular universities across Ontario.
      </p>
      <UniversitySearch universities={items} />
    </div>
  );
}
