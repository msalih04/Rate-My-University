import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { summarizeReviews } from "@/lib/ratings";
import { rankUniversities, type Preferences, type UniversityForMatch } from "@/lib/recommend";
import { generateRecommendationSummary } from "@/lib/aiSummary";
import { PROGRAM_CATEGORIES, SETTINGS, SIZE_CATEGORIES } from "@/lib/categories";

function isValidPreferences(body: unknown): body is Preferences {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  const category = b.category;
  const setting = b.setting;
  const size = b.size;

  if (typeof category !== "string" || !(category === "NO_PREFERENCE" || (PROGRAM_CATEGORIES as readonly string[]).includes(category))) {
    return false;
  }
  if (typeof setting !== "string" || !(setting === "NO_PREFERENCE" || (SETTINGS as readonly string[]).includes(setting))) {
    return false;
  }
  if (typeof size !== "string" || !(size === "NO_PREFERENCE" || (SIZE_CATEGORIES as readonly string[]).includes(size))) {
    return false;
  }
  for (const key of ["coopImportance", "researchImportance", "socialLifeImportance", "affordabilityImportance"] as const) {
    const n = Number(b[key]);
    if (!Number.isFinite(n) || n < 1 || n > 5) return false;
  }
  return true;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!isValidPreferences(body)) {
    return NextResponse.json({ error: "Invalid preferences payload." }, { status: 400 });
  }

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

  const ranked = rankUniversities(forMatch, body);
  const top = ranked.slice(0, 4);

  const summary = await generateRecommendationSummary(top, body);

  return NextResponse.json({
    summary,
    matches: top.map((m) => ({
      score: m.score,
      reasons: m.reasons,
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
  });
}
