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
    .filter((m) => !m.caveat)
    .map((m) => m.university.shortName)
    .join(" and ");

  let text = `Based on ${fieldPhrase} and what you told me matters most, ${best.university.name} looks like your strongest fit (${best.score}/100 match).`;
  const detail = best.caveat ?? best.reasons[0];
  if (detail) {
    text += ` ${detail}`;
  }
  if (best.costNote) {
    text += ` ${best.costNote}`;
  }
  if (runnerUps) {
    text += ` Also worth a look: ${runnerUps}.`;
  }
  return text;
}

export async function generateRecommendationSummary(
  top: MatchResult[],
  prefs: Preferences,
  useAi = true,
): Promise<string> {
  const client = useAi ? getGeminiClient() : null;
  if (!client) return fallbackSummary(top, prefs);

  try {
    const [best, ...others] = top;
    const context = [best, ...others.filter((m) => !m.caveat).slice(0, 2)]
      .map(
        (m, i) =>
          `${i + 1}. ${m.university.name} (${m.score}/100 match, tuition about $${m.university.avgTuitionCAD}/year)${
            m.matchedProgram ? `, program: ${m.matchedProgram.name}` : ""
          }. ${m.caveat ? `Caveat: ${m.caveat} ` : ""}${m.costNote ? `Drawback: ${m.costNote} ` : ""}Reasons: ${m.reasons.join(" ")}`,
      )
      .join("\n");

    const response = await withGeminiRetry(() =>
      client.models.generateContent({
        model: GEMINI_MODEL,
        contents: `What the student wants: ${JSON.stringify(prefs)}\n\nRanked matches:\n${context}`,
        config: {
          systemInstruction:
            "You are a friendly university admissions counselor chatbot for Ontario high school students. A student answered a preference quiz and we scored 7 Ontario universities for them. Write a warm, 2-4 sentence recommendation summary (no markdown, no headers) explaining why the #1 match fits them best, briefly mentioning 1-2 runner-ups. Mention only the schools listed, and use only the facts given. If the top match has a caveat or drawback, say so plainly and never present it as a plus. In the preferences, importance runs from 1 (doesn't matter) to 5 (top priority). If only one school is listed, don't mention runner-ups or how many matches there are. Never use em dashes. Be concrete, not generic.",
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
