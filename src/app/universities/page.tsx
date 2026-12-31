import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { summarizeReviews } from "@/lib/ratings";
import { UniversitySearch } from "@/components/UniversitySearch";

export const metadata = { title: "Universities | Rate My University" };

export default async function UniversitiesPage() {
  // Without this the page is prerendered at build time, freezing ratings until the next deploy.
  await connection();

  const universities = await prisma.university.findMany({
    include: { programs: true, reviews: { where: { programId: null } } },
    orderBy: { name: "asc" },
  });

  const items = universities.map((u) => {
    const summary = summarizeReviews(u.reviews);
    return {
      slug: u.slug,
      name: u.name,
      shortName: u.shortName,
      city: u.city,
      setting: u.setting,
      sizeCategory: u.sizeCategory,
      studentPopulation: u.studentPopulation,
      description: u.description,
      overallRating: summary.count > 0 ? summary.overall : null,
      reviewCount: summary.count,
      avgTuitionCAD: u.avgTuitionCAD,
      coopStrength: u.coopStrength,
      programNames: u.programs.map((p) => p.name),
    };
  });

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
      <h1 className="font-serif text-3xl text-ink mb-2">All Universities</h1>
      <p className="text-muted mb-8">Search and filter Ontario&apos;s top schools by name, city, setting, or program to find your shortlist.</p>
      <UniversitySearch universities={items} />
    </div>
  );
}
