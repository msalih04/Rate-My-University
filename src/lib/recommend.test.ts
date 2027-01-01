import { describe, expect, it } from "vitest";
import { rankUniversities, type Preferences, type ProgramForMatch, type UniversityForMatch } from "@/lib/recommend";

const neutral: Preferences = {
  category: "NO_PREFERENCE",
  setting: "NO_PREFERENCE",
  size: "NO_PREFERENCE",
  coopImportance: 3,
  researchImportance: 3,
  socialLifeImportance: 3,
  affordabilityImportance: 3,
};

function program(overrides: Partial<ProgramForMatch> = {}): ProgramForMatch {
  return { id: "p", slug: "p", name: "Mathematics", category: "MATH_STATS", hasCoop: false, overallRating: 4, ...overrides };
}

function school(shortName: string, overrides: Partial<UniversityForMatch> = {}): UniversityForMatch {
  return {
    id: shortName,
    slug: shortName,
    name: shortName,
    shortName,
    city: "Somewhere",
    setting: "Mid-Size City",
    sizeCategory: "Medium",
    avgTuitionCAD: 9000,
    coopStrength: 3,
    researchIntensity: 3,
    campusVibeBaseline: 3,
    overallRating: null,
    campusLifeRating: null,
    programs: [],
    ...overrides,
  };
}

const order = (schools: UniversityForMatch[], prefs: Partial<Preferences>) =>
  rankUniversities(schools, { ...neutral, ...prefs }).map((m) => m.university.shortName);

describe("rankUniversities", () => {
  it("ranks a school with the chosen program above a better all-round school without it", () => {
    const hasMath = school("HasMath", { programs: [program()], setting: "Big City", sizeCategory: "Large" });
    const noMath = school("NoMath", { coopStrength: 5, researchIntensity: 5, campusVibeBaseline: 5, avgTuitionCAD: 7000 });
    const prefs = { category: "MATH_STATS", setting: "Mid-Size City", size: "Medium" } as const;

    expect(order([noMath, hasMath], prefs)).toEqual(["HasMath", "NoMath"]);

    const [first, second] = rankUniversities([noMath, hasMath], { ...neutral, ...prefs });
    expect(first.caveat).toBeNull();
    expect(second.caveat).toContain("Math & Statistics");
  });

  it("puts a school with the specific program a student named above others in the same field", () => {
    const health = { category: "HEALTH_SCIENCES", overallRating: 5 } as const;
    const nutrition = school("Nutrition", { programs: [program({ ...health, name: "Nutrition" })], avgTuitionCAD: 7000 });
    const nursing = school("Nursing", { programs: [program({ ...health, name: "Nursing", overallRating: 3 })] });
    const prefs = { ...neutral, category: "HEALTH_SCIENCES", program: "nursing" } as const;

    const [first, second] = rankUniversities([nutrition, nursing], prefs);
    expect(first).toMatchObject({ university: { shortName: "Nursing" }, caveat: null });
    expect(second.caveat).toContain("nursing");
  });

  it("says so, without reordering schools, when nobody lists the named program", () => {
    const a = school("A", { programs: [program()] });
    const plain = rankUniversities([a], { ...neutral, category: "MATH_STATS" })[0];
    const unlisted = rankUniversities([a], { ...neutral, category: "MATH_STATS", program: "astronomy" })[0];
    expect(unlisted.caveat).toContain("astronomy");
    expect(unlisted.score).toBe(plain.score);
  });

  it("scores a full match at 100 even when nothing else matters to the student", () => {
    const uni = school("A", { programs: [program({ overallRating: 5 })], coopStrength: 5, researchIntensity: 5, campusVibeBaseline: 5, avgTuitionCAD: 1 });
    const prefs = { ...neutral, category: "MATH_STATS", setting: "Mid-Size City", size: "Medium", coopImportance: 1, researchImportance: 1, socialLifeImportance: 1, affordabilityImportance: 1 } as const;
    expect(rankUniversities([uni, school("B", { avgTuitionCAD: 9 })], prefs)[0].score).toBe(100);
  });

  it("only calls tuition affordable when it's below the typical school's", () => {
    const schools = [5000, 9000, 9500, 30000].map((t) => school(`T${t}`, { avgTuitionCAD: t }));
    const affordable = rankUniversities(schools, { ...neutral, affordabilityImportance: 5 })
      .filter((m) => m.reasons.some((reason) => reason.includes("affordable")))
      .map((m) => m.university.shortName);
    expect(affordable.sort()).toEqual(["T5000", "T9000"]);
  });

  it("points out high tuition only when cost matters to the student", () => {
    const schools = [5000, 9000, 30000].map((t) => school(`T${t}`, { avgTuitionCAD: t }));
    const noted = (affordabilityImportance: number) =>
      rankUniversities(schools, { ...neutral, affordabilityImportance })
        .filter((m) => m.costNote)
        .map((m) => m.university.shortName);
    expect(noted(5)).toEqual(["T30000"]);
    expect(noted(3)).toEqual([]);
  });

  it("picks the school's best-rated program in the chosen field", () => {
    const uni = school("A", {
      programs: [program({ id: "low", overallRating: 2 }), program({ id: "high", overallRating: 5 })],
    });
    expect(rankUniversities([uni], { ...neutral, category: "MATH_STATS" })[0].matchedProgram?.id).toBe("high");
  });

  it("lets what the student cares about decide between otherwise opposite schools", () => {
    const coop = school("Coop", { coopStrength: 5, avgTuitionCAD: 12000 });
    const cheap = school("Cheap", { coopStrength: 1, avgTuitionCAD: 6000 });

    expect(order([cheap, coop], { coopImportance: 5, affordabilityImportance: 1 })[0]).toBe("Coop");
    expect(order([coop, cheap], { coopImportance: 1, affordabilityImportance: 5 })[0]).toBe("Cheap");
  });

  it("prefers the requested setting and size", () => {
    const match = school("Match", { setting: "Big City", sizeCategory: "Large" });
    const other = school("Other", { setting: "Small City", sizeCategory: "Small" });
    expect(order([other, match], { setting: "Big City", size: "Large" })[0]).toBe("Match");
  });

  it("uses real campus life ratings over the baseline once reviews exist", () => {
    const reviewed = school("Reviewed", { campusVibeBaseline: 1, campusLifeRating: 5 });
    const baseline = school("Baseline", { campusVibeBaseline: 3 });
    expect(order([baseline, reviewed], { socialLifeImportance: 5 })[0]).toBe("Reviewed");
  });

  it("keeps every score between 0 and 100", () => {
    const perfect = school("Perfect", {
      coopStrength: 5,
      researchIntensity: 5,
      campusVibeBaseline: 5,
      avgTuitionCAD: 1,
      programs: [program({ hasCoop: true, overallRating: 5 })],
    });
    const worst = school("Worst", { coopStrength: 0, researchIntensity: 0, campusVibeBaseline: 0, avgTuitionCAD: 99999 });
    const all5 = { coopImportance: 5, researchImportance: 5, socialLifeImportance: 5, affordabilityImportance: 5 };
    const scores = rankUniversities([perfect, worst], {
      ...neutral,
      ...all5,
      category: "MATH_STATS",
      setting: "Mid-Size City",
      size: "Medium",
    }).map((m) => m.score);

    expect(scores[0]).toBe(100);
    expect(scores[1]).toBeGreaterThanOrEqual(0);
  });

  it("handles every school charging the same tuition", () => {
    const [result] = rankUniversities([school("A"), school("B")], neutral);
    expect(Number.isFinite(result.score)).toBe(true);
  });
});
