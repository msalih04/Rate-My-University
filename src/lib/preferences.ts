import { z } from "zod";
import { PROGRAM_CATEGORIES, SETTINGS, SIZE_CATEGORIES } from "@/lib/categories";
import type { Preferences } from "@/lib/recommend";

export const MAX_PROGRAM_LENGTH = 60;

const importance = z.number().int().min(1).max(5);

export const PreferencesSchema = z.object({
  category: z.enum([...PROGRAM_CATEGORIES, "NO_PREFERENCE"]),
  program: z.string().trim().max(MAX_PROGRAM_LENGTH).optional(),
  setting: z.enum([...SETTINGS, "NO_PREFERENCE"]),
  size: z.enum([...SIZE_CATEGORIES, "NO_PREFERENCE"]),
  coopImportance: importance,
  researchImportance: importance,
  socialLifeImportance: importance,
  affordabilityImportance: importance,
});

export const NEUTRAL_PREFERENCES: Required<Preferences> = {
  category: "NO_PREFERENCE",
  program: "",
  setting: "NO_PREFERENCE",
  size: "NO_PREFERENCE",
  coopImportance: 3,
  researchImportance: 3,
  socialLifeImportance: 3,
  affordabilityImportance: 3,
};
