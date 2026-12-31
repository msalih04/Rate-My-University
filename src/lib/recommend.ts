import { PROGRAM_CATEGORY_LABELS, type ProgramCategory, type Setting, type SizeCategory } from "@/lib/categories";

export type Preferences = {
  category: ProgramCategory | "NO_PREFERENCE";
  setting: Setting | "NO_PREFERENCE";
  size: SizeCategory | "NO_PREFERENCE";
  coopImportance: number; // 1-5
  researchImportance: number; // 1-5
  socialLifeImportance: number; // 1-5
  affordabilityImportance: number; // 1-5
};

export type ProgramForMatch = {
  id: string;
  slug: string;
  name: string;
  category: string;
  hasCoop: boolean;
  overallRating: number | null;
};

export type UniversityForMatch = {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  city: string;
  setting: string;
  sizeCategory: string;
  avgTuitionCAD: number;
  coopStrength: number;
  researchIntensity: number;
  campusVibeBaseline: number;
  overallRating: number | null;
  campusLifeRating: number | null;
  programs: ProgramForMatch[];
};

export type MatchResult = {
  university: UniversityForMatch;
  score: number;
  matchedProgram: ProgramForMatch | null;
  reasons: string[];
  caveat: string | null;
};

const SIZE_ORDER: Record<string, number> = { Small: 0, Medium: 1, Large: 2 };

function sizeDistance(a: string, b: string) {
  return Math.abs((SIZE_ORDER[a] ?? 1) - (SIZE_ORDER[b] ?? 1));
}

function importanceMultiplier(importance: number, minMult = 0.1, maxMult = 1) {
  const clamped = Math.min(5, Math.max(1, importance));
  return minMult + ((maxMult - minMult) * (clamped - 1)) / 4;
}

export function scoreUniversity(
  uni: UniversityForMatch,
  prefs: Preferences,
  tuitionRange: { min: number; max: number },
): MatchResult {
  const reasons: string[] = [];
  let caveat: string | null = null;
  let score = 0;

  // Program fit (0-25)
  let matchedProgram: ProgramForMatch | null = null;
  if (prefs.category === "NO_PREFERENCE") {
    score += 16;
  } else {
    const candidates = uni.programs.filter((p) => p.category === prefs.category);
    if (candidates.length > 0) {
      candidates.sort((a, b) => (b.overallRating ?? 3.8) - (a.overallRating ?? 3.8));
      matchedProgram = candidates[0];
      const quality = matchedProgram.overallRating ?? 3.8;
      score += 20 + (quality - 3) * 2.5;
      reasons.push(
        `Offers ${matchedProgram.name} (${PROGRAM_CATEGORY_LABELS[prefs.category as ProgramCategory]})${
          matchedProgram.overallRating ? ` rated ${matchedProgram.overallRating.toFixed(1)}/5 by students` : ""
        }.`,
      );
      if (matchedProgram.hasCoop && prefs.coopImportance >= 4) {
        score += 4;
        reasons.push(`${matchedProgram.name} includes a co-op / work-integrated learning option.`);
      }
    } else {
      score += 3;
      caveat = `Doesn't have a dedicated ${PROGRAM_CATEGORY_LABELS[prefs.category]} program.`;
    }
  }

  // Setting fit (0-12)
  if (prefs.setting === "NO_PREFERENCE") {
    score += 7;
  } else if (uni.setting === prefs.setting) {
    score += 12;
    reasons.push(`Located in ${uni.city}, a ${uni.setting.toLowerCase()}, matching your preferred setting.`);
  } else {
    score += 3;
  }

  // Size fit (0-12)
  if (prefs.size === "NO_PREFERENCE") {
    score += 7;
  } else {
    const dist = sizeDistance(uni.sizeCategory, prefs.size);
    if (dist === 0) {
      score += 12;
      reasons.push(`A ${uni.sizeCategory.toLowerCase()}-sized school, matching your preferred campus size.`);
    } else if (dist === 1) {
      score += 7;
    } else {
      score += 2;
    }
  }

  // Co-op alignment (0-15)
  const coopMult = importanceMultiplier(prefs.coopImportance);
  score += 15 * coopMult * (uni.coopStrength / 5);
  if (prefs.coopImportance >= 4 && uni.coopStrength >= 4) {
    reasons.push(`Strong co-op / experiential learning culture (${uni.coopStrength}/5), which you said matters to you.`);
  }

  // Research alignment (0-10)
  const researchMult = importanceMultiplier(prefs.researchImportance);
  score += 10 * researchMult * (uni.researchIntensity / 5);
  if (prefs.researchImportance >= 4 && uni.researchIntensity >= 4) {
    reasons.push(`High research intensity (${uni.researchIntensity}/5) for getting involved in undergrad research.`);
  }

  // Social life / school spirit alignment (0-11)
  const socialBaseline = uni.campusLifeRating ?? uni.campusVibeBaseline;
  const socialMult = importanceMultiplier(prefs.socialLifeImportance);
  score += 11 * socialMult * (socialBaseline / 5);
  if (prefs.socialLifeImportance >= 4 && socialBaseline >= 4) {
    reasons.push(`Students rate campus life / school spirit highly (${socialBaseline.toFixed(1)}/5).`);
  }

  // Affordability alignment (0-15)
  const { min, max } = tuitionRange;
  const affordability = max > min ? (max - uni.avgTuitionCAD) / (max - min) : 0.5;
  const affordabilityMult = importanceMultiplier(prefs.affordabilityImportance);
  score += 15 * affordabilityMult * affordability;
  if (prefs.affordabilityImportance >= 4 && affordability >= 0.6) {
    reasons.push(`Relatively affordable tuition (~$${uni.avgTuitionCAD.toLocaleString()} CAD/yr) for domestic students.`);
  }

  if (uni.overallRating) {
    reasons.push(`Overall student rating: ${uni.overallRating.toFixed(1)}/5.`);
  }

  // Not offering the student's field outweighs everything else, so it can't be made up on other factors.
  if (caveat) score *= 0.6;

  return {
    university: uni,
    score: Math.round(Math.min(100, Math.max(0, score)) * 10) / 10,
    matchedProgram,
    reasons: reasons.slice(0, 5),
    caveat,
  };
}

export function rankUniversities(universities: UniversityForMatch[], prefs: Preferences): MatchResult[] {
  const tuitions = universities.map((u) => u.avgTuitionCAD);
  const tuitionRange = { min: Math.min(...tuitions), max: Math.max(...tuitions) };

  return universities
    .map((u) => scoreUniversity(u, prefs, tuitionRange))
    .sort((a, b) => b.score - a.score);
}
