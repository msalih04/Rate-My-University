import { NextResponse } from "next/server";
import { getRecommendationResult } from "@/lib/getRankedMatches";
import { PreferencesSchema } from "@/lib/preferences";
import { checkChatRate, getClientIp } from "@/lib/rateLimit";

export async function POST(request: Request) {
  if (!checkChatRate(`recommend:${getClientIp(request)}`)) {
    return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }

  const preferences = PreferencesSchema.safeParse(await request.json().catch(() => null));
  if (!preferences.success) {
    return NextResponse.json({ error: "Invalid preferences." }, { status: 400 });
  }

  return NextResponse.json(await getRecommendationResult(preferences.data));
}
