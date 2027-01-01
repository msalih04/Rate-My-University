import { isSpecificProgram, matchesProgram } from "@/lib/programMatch";
import { PROGRAM_CATEGORY_LABELS, type ProgramCategory, type Setting, type SizeCategory } from "@/lib/categories";

export type Preferences = {
  category: ProgramCategory | "NO_PREFERENCE";
  /** A specific program the student named, such as "nursing". */
  program?: string;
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
  /** Set when tuition matters to the student and this school costs more than most. */
  costNote: string | null;
};

const SIZE_ORDER: Record<string, number> = { Small: 0, Medium: 1, Large: 2 };

function sizeDistance(a: string, b: string) {
  return Math.abs((SIZE_ORDER[a] ?? 1) - (SIZE_ORDER[b] ?? 1));
}

function importanceMultiplier(importance: number, minMult = 0.1, maxMult = 1) {
  const clamped = Math.min(5, Math.max(1, importance));
  return minMult + ((maxMult - minMult) * (clamped - 1)) / 4;
}

type Comparison = {
  tuition: { min: number; max: number; median: number };
  /** Whether any school lists the specific program the student named. */
  programListedSomewhere: boolean;
};

/** The most points any school could earn for these answers, so scores read as a true percentage. */
function maxScore(prefs: Preferences, wantsProgram: boolean): number {
  return (
    (wantsProgram ? 25 + (prefs.coopImportance >= 4 ? 4 : 0) : 16) +
    (prefs.setting === "NO_PREFERENCE" ? 7 : 12) +
    (prefs.size === "NO_PREFERENCE" ? 7 : 12) +
    15 * importanceMultiplier(prefs.coopImportance) +
    10 * importanceMultiplier(prefs.researchImportance) +
    11 * importanceMultiplier(prefs.socialLifeImportance) +
    15 * importanceMultiplier(prefs.affordabilityImportance)
  );
}

function bestProgram(programs: ProgramForMatch[], preferCoop: boolean): ProgramForMatch | null {
  const rank = (p: ProgramForMatch) => (p.overallRating ?? 3.8) + (preferCoop && p.hasCoop ? 0.01 : 0);
  return [...programs].sort((a, b) => rank(b) - rank(a))[0] ?? null;
}

function scoreUniversity(
  uni: UniversityForMatch,
  prefs: Preferences,
  { tuition, programListedSomewhere }: Comparison,
): MatchResult {
  const reasons: string[] = [];
  let caveat: string | null = null;
  let score = 0;

  // Program fit (0-25, plus 4 for co-op)
  const named = prefs.program && isSpecificProgram(prefs.program) ? prefs.program : null;
  const wantsProgram = named !== null || prefs.category !== "NO_PREFERENCE";
  const preferCoop = prefs.coopImportance >= 4;
  const namedMatch = named
    ? bestProgram(uni.programs.filter((p) => matchesProgram(named, p.name)), preferCoop)
    : null;
  const matchedProgram =
    namedMatch ?? bestProgram(uni.programs.filter((p) => p.category === prefs.category), preferCoop);

  if (!wantsProgram) {
    score += 16;
  } else if (matchedProgram) {
    score += 20 + ((matchedProgram.overallRating ?? 3.8) - 3) * 2.5;
    reasons.push(
      `Offers ${matchedProgram.name}${
        matchedProgram.overallRating ? `, rated ${matchedProgram.overallRating.toFixed(1)}/5 by students` : ""
      }.`,
    );
    if (matchedProgram.hasCoop && preferCoop) {
      score += 4;
      reasons.push(`${matchedProgram.name} includes a co-op / work-integrated learning option.`);
    }
  } else {
    score += 3;
  }

  const missing = named && !namedMatch ? named : !matchedProgram && prefs.category !== "NO_PREFERENCE" ? PROGRAM_CATEGORY_LABELS[prefs.category] : null;
  if (missing) caveat = `No ${missing} program listed here yet.`;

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
  const { min, max, median } = tuition;
  const affordability = max > min ? (max - uni.avgTuitionCAD) / (max - min) : 0.5;
  const affordabilityMult = importanceMultiplier(prefs.affordabilityImportance);
  score += 15 * affordabilityMult * affordability;
  if (prefs.affordabilityImportance >= 4 && uni.avgTuitionCAD < median) {
    reasons.push(`Relatively affordable tuition (~$${uni.avgTuitionCAD.toLocaleString()} CAD/yr) for domestic students.`);
  }

  if (uni.overallRating) {
    reasons.push(`Overall student rating: ${uni.overallRating.toFixed(1)}/5.`);
  }

  // Not offering what the student wants to study can't be made up on other factors. When no school
  // lists it, they're all equal and only the caveat matters.
  if (!matchedProgram && wantsProgram) score *= 0.6;
  else if (caveat && programListedSomewhere) score *= 0.6;

  return {
    university: uni,
    score: Math.round(Math.min(100, (100 * score) / maxScore(prefs, wantsProgram)) * 10) / 10,
    matchedProgram,
    reasons: reasons.slice(0, 5),
    caveat,
    costNote:
      prefs.affordabilityImportance >= 4 && uni.avgTuitionCAD > median
        ? `Tuition is higher than at most schools here (~$${uni.avgTuitionCAD.toLocaleString("en-CA")} CAD/yr).`
        : null,
  };
}

export function rankUniversities(universities: UniversityForMatch[], prefs: Preferences): MatchResult[] {
  const tuitions = universities.map((u) => u.avgTuitionCAD).sort((a, b) => a - b);
  const comparison: Comparison = {
    tuition: { min: tuitions[0], max: tuitions[tuitions.length - 1], median: tuitions[Math.floor(tuitions.length / 2)] },
    programListedSomewhere: universities.some((u) => u.programs.some((p) => matchesProgram(prefs.program ?? "", p.name))),
  };

  return universities
    .map((u) => scoreUniversity(u, prefs, comparison))
    .sort((a, b) => b.score - a.score);
}
