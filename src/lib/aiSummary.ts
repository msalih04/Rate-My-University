import type { MatchResult, Preferences } from "@/lib/recommend";
import { PROGRAM_CATEGORY_LABELS, type ProgramCategory } from "@/lib/categories";

function fallbackSummary(top: MatchResult[], prefs: Preferences): string {
  const best = top[0];
  if (!best) return "I couldn't find a strong match — try adjusting your preferences.";

  const fieldPhrase =
    prefs.category === "NO_PREFERENCE"
      ? "your priorities"
      : `${PROGRAM_CATEGORY_LABELS[prefs.category as ProgramCategory]}`;

  const runnerUps = top
    .slice(1, 3)
    .map((m) => m.university.shortName)
    .join(" and ");

  let text = `Based on ${fieldPhrase} and what you told me matters most, ${best.university.name} looks like your strongest fit (${best.score}/100 match).`;
  if (best.reasons.length) {
    text += ` ${best.reasons[0]}`;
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
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return fallbackSummary(top, prefs);
  }

  try {
    const context = top
      .slice(0, 3)
      .map(
        (m, i) =>
          `${i + 1}. ${m.university.name} (${m.score}/100 match)${
            m.matchedProgram ? ` — program: ${m.matchedProgram.name}` : ""
          }. Reasons: ${m.reasons.join(" ")}`,
      )
      .join("\n");

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5",
        max_tokens: 220,
        messages: [
          {
            role: "user",
            content: `You are a friendly university admissions counselor chatbot for Ontario high school students. A student answered a preference quiz and we scored 7 Ontario universities for them. Write a warm, 2-4 sentence recommendation summary (no markdown, no headers) explaining why the #1 match fits them best, briefly mentioning 1-2 runner-ups. Be concrete, not generic.\n\nRanked matches:\n${context}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) throw new Error(`Anthropic API returned ${res.status}`);
    const data = await res.json();
    const text = data?.content?.[0]?.text;
    if (typeof text === "string" && text.trim()) return text.trim();
    throw new Error("Empty response from model");
  } catch {
    return fallbackSummary(top, prefs);
  }
}
