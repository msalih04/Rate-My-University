import { ThinkingLevel } from "@google/genai";
import type { MatchResult, Preferences } from "@/lib/recommend";
import { PROGRAM_CATEGORY_LABELS, type ProgramCategory } from "@/lib/categories";
import { getGeminiClient, GEMINI_MODEL, withGeminiRetry } from "@/lib/gemini";

function fallbackSummary(top: MatchResult[], prefs: Preferences): string {
  const best = top[0];
  if (!best) return "I couldn't find a strong match. Try adjusting your preferences.";

  const fieldPhrase =
    prefs.category === "NO_PREFERENCE"
      ? "your priorities"
      : `${PROGRAM_CATEGORY_LABELS[prefs.category as ProgramCategory]}`;

  const runnerUps = top
    .slice(1, 3)
    .map((m) => m.university.shortName)
    .join(" and ");

  let text = `Based on ${fieldPhrase} and what you told me matters most, ${best.university.name} looks like your strongest fit (${best.score}/100 match).`;
  const detail = best.caveat ?? best.reasons[0];
  if (detail) {
    text += ` ${detail}`;
  }
  if (runnerUps) {
    text += ` ${runnerUps} are also worth a close look if you want to compare options.`;
  }
  return text;
}

export async function generateRecommendationSummary(
  top: MatchResult[],
  prefs: Preferences,
): Promise<string> {
  const client = getGeminiClient();
  if (!client) return fallbackSummary(top, prefs);

  try {
    const context = top
      .slice(0, 3)
      .map(
        (m, i) =>
          `${i + 1}. ${m.university.name} (${m.score}/100 match)${
            m.matchedProgram ? `, program: ${m.matchedProgram.name}` : ""
          }. ${m.caveat ? `Caveat: ${m.caveat} ` : ""}Reasons: ${m.reasons.join(" ")}`,
      )
      .join("\n");

    const response = await withGeminiRetry(() =>
      client.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Ranked matches:\n${context}`,
        config: {
          systemInstruction:
            "You are a friendly university admissions counselor chatbot for Ontario high school students. A student answered a preference quiz and we scored 7 Ontario universities for them. Write a warm, 2-4 sentence recommendation summary (no markdown, no headers) explaining why the #1 match fits them best, briefly mentioning 1-2 runner-ups. Be concrete, not generic.",
          maxOutputTokens: 400,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
      }),
    );

    const text = response.text;
    if (typeof text === "string" && text.trim()) return text.trim();
    throw new Error("Empty response from model");
  } catch (err) {
    console.error("[gemini] generateRecommendationSummary failed, using deterministic fallback:", err);
    return fallbackSummary(top, prefs);
  }
}
