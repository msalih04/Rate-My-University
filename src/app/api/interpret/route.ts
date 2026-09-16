import { NextResponse } from "next/server";
import { interpretPreferencesFromText } from "@/lib/interpretPreferences";
import { getRecommendationResult } from "@/lib/getRankedMatches";
import { checkSubmissionRate, getClientIp } from "@/lib/rateLimit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!checkSubmissionRate(`interpret:${ip}`)) {
    return NextResponse.json({ error: "Too many requests — please slow down and try again shortly." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const message = (body as Record<string, unknown> | null)?.message;
  if (typeof message !== "string" || message.trim().length < 3) {
    return NextResponse.json({ error: "Please describe what you're looking for in a bit more detail." }, { status: 400 });
  }
  if (message.length > 2000) {
    return NextResponse.json({ error: "That message is too long." }, { status: 400 });
  }

  const { preferences, reply } = await interpretPreferencesFromText(message);
  const result = await getRecommendationResult(preferences);

  return NextResponse.json({
    understood: preferences,
    acknowledgement: reply,
    ...result,
  });
}
