import { prisma } from "@/lib/prisma";
import { summarizeReviews } from "@/lib/ratings";
import { rankUniversities, type Preferences, type UniversityForMatch } from "@/lib/recommend";
import { generateRecommendationSummary } from "@/lib/aiSummary";

export type RecommendationResult = {
  summary: string;
  matches: {
    score: number;
    reasons: string[];
    caveat: string | null;
    matchedProgram: { id: string; slug: string; name: string } | null;
    university: {
      id: string;
      slug: string;
      name: string;
      shortName: string;
      city: string;
      setting: string;
      sizeCategory: string;
      avgTuitionCAD: number;
      overallRating: number | null;
    };
  }[];
};

export async function getRecommendationResult(preferences: Preferences, useAi = true): Promise<RecommendationResult> {
  const universities = await prisma.university.findMany({
    include: {
      programs: { include: { reviews: true } },
      reviews: { where: { programId: null } },
    },
  });

  const forMatch: UniversityForMatch[] = universities.map((u) => {
    const uniSummary = summarizeReviews(u.reviews);
    return {
      id: u.id,
      slug: u.slug,
      name: u.name,
      shortName: u.shortName,
      city: u.city,
      setting: u.setting,
      sizeCategory: u.sizeCategory,
      avgTuitionCAD: u.avgTuitionCAD,
      coopStrength: u.coopStrength,
      researchIntensity: u.researchIntensity,
      campusVibeBaseline: u.campusVibeBaseline,
      overallRating: uniSummary.count > 0 ? uniSummary.overall : null,
      campusLifeRating: uniSummary.count > 0 ? uniSummary.campusLife : null,
      programs: u.programs.map((p) => {
        const pSummary = summarizeReviews(p.reviews);
        return {
          id: p.id,
          slug: p.slug,
          name: p.name,
          category: p.category,
          hasCoop: p.hasCoop,
          overallRating: pSummary.count > 0 ? pSummary.overall : null,
        };
      }),
    };
  });

  const ranked = rankUniversities(forMatch, preferences);
  const top = ranked.slice(0, 4);

  const summary = await generateRecommendationSummary(top, preferences, useAi);

  return {
    summary,
    matches: top.map((m) => ({
      score: m.score,
      reasons: m.reasons,
      caveat: m.caveat,
      matchedProgram: m.matchedProgram
        ? { id: m.matchedProgram.id, slug: m.matchedProgram.slug, name: m.matchedProgram.name }
        : null,
      university: {
        id: m.university.id,
        slug: m.university.slug,
        name: m.university.name,
        shortName: m.university.shortName,
        city: m.university.city,
        setting: m.university.setting,
        sizeCategory: m.university.sizeCategory,
        avgTuitionCAD: m.university.avgTuitionCAD,
        overallRating: m.university.overallRating,
      },
    })),
  };
}
