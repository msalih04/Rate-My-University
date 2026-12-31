import { NextResponse } from "next/server";
import { getRecommendationResult } from "@/lib/getRankedMatches";
import { checkChatRate, getClientIp } from "@/lib/rateLimit";
import type { Preferences } from "@/lib/recommend";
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
  if (!checkChatRate(`recommend:${getClientIp(request)}`)) {
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  if (!isValidPreferences(body)) {
    return NextResponse.json({ error: "Invalid preferences payload." }, { status: 400 });
  }

  const result = await getRecommendationResult(body);
  return NextResponse.json(result);
}
