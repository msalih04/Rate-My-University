import { ThinkingLevel } from "@google/genai";
import { z } from "zod";
import { getGeminiClient, GEMINI_MODEL, withGeminiRetry } from "@/lib/gemini";
import { PROGRAM_CATEGORIES, PROGRAM_CATEGORY_LABELS, SETTINGS, SIZE_CATEGORIES, type ProgramCategory, type Setting, type SizeCategory } from "@/lib/categories";
import type { Preferences } from "@/lib/recommend";

const PreferencesSchema = z.object({
  category: z.enum([...PROGRAM_CATEGORIES, "NO_PREFERENCE"]),
  setting: z.enum([...SETTINGS, "NO_PREFERENCE"]),
  size: z.enum([...SIZE_CATEGORIES, "NO_PREFERENCE"]),
  coopImportance: z.number().int().min(1).max(5),
  researchImportance: z.number().int().min(1).max(5),
  socialLifeImportance: z.number().int().min(1).max(5),
  affordabilityImportance: z.number().int().min(1).max(5),
  reply: z
    .string()
    .describe("A warm, specific 1-2 sentence acknowledgement of what you understood from the student's message."),
});

export type InterpretedPreferences = {
  preferences: Preferences;
  reply: string;
};

const PREFERENCE_FIELDS_PROMPT = `Field of study categories you can choose from: ${PROGRAM_CATEGORIES.map((c) => `${c} (${PROGRAM_CATEGORY_LABELS[c as ProgramCategory]})`).join(", ")}.
If no field of study is mentioned or they say they're undecided, use NO_PREFERENCE.

Campus setting options: ${SETTINGS.join(", ")}, or NO_PREFERENCE if not mentioned.
School size options: ${SIZE_CATEGORIES.join(", ")}, or NO_PREFERENCE if not mentioned.

For coopImportance, researchImportance, socialLifeImportance, and affordabilityImportance, infer a 1-5 importance score from context (1 = they said it doesn't matter, 3 = not mentioned or neutral, 5 = clearly a top priority). Use 3 for anything the student didn't actually signal.`;

const SYSTEM_PROMPT = `You help Ontario high school students describe, in their own words, what they're looking for in a university. Read their free-text message and extract structured preferences.

${PREFERENCE_FIELDS_PROMPT}

Write "reply" as a short, friendly sentence or two reflecting back what you picked up, as if you're a helpful admissions counselor confirming you understood them.`;

const CHAT_SYSTEM_PROMPT = `You are a friendly Ontario university admissions counselor having an ongoing back-and-forth chat with a high school student to understand what they're looking for. Read the full conversation history and extract the student's cumulative preferences from everything they've said so far. A later message can update or override an earlier one.

${PREFERENCE_FIELDS_PROMPT}

The student can type whatever they want, so treat this as a real conversation, not a form: if you're missing a piece of information you're curious about, ask a short, natural follow-up question in "reply". If you feel you understand them well enough already, say so and mention they can click "Show my matches" whenever they're ready, or ask if there's anything else they'd like to add. Keep "reply" to 1-3 conversational sentences.`;

const CATEGORY_KEYWORDS: [ProgramCategory, RegExp][] = [
  ["ENGINEERING", /\bengineer(ing|s)?\b/],
  ["COMPUTER_SCIENCE", /\b(computer science|comp ?sci|cs|coding|programming|software|computers?)\b/],
  ["HEALTH_SCIENCES", /\b(health( sciences?)?|nurs(e|ing)|medicine|pre-?med|pharmacy|kinesiology)\b/],
  ["BUSINESS", /\b(business|biz|commerce|finance|marketing|accounting)\b/],
  ["LIFE_SCIENCES", /\b(life sciences?|biology|biomed(ical)?)\b/],
  ["MATH_STATS", /\b(math(s|ematics)?|stat(s|istics)|actuarial)\b/],
  ["SOCIAL_SCIENCES", /\b(social (sciences?|work)|psych(ology)?|economics|political (science|studies)|criminology|sociology)\b/],
  ["AGRICULTURE_ENVIRONMENT", /\b(agricultur(e|al)|environment(al)?|food science)\b/],
  ["MEDIA_COMMUNICATIONS", /\b(media|communications?|journalism|film)\b/],
  ["ARTS_HUMANITIES", /\b(arts|humanities|english|history|philosophy|music|fashion|architecture)\b/],
  ["EDUCATION", /\b(teach(er|ing)|(study|studying|major in) education|concurrent education)\b/],
];
const SETTING_KEYWORDS: [Setting, RegExp][] = [
  ["Big City", /\b(big city|downtown|urban|toronto)\b/],
  ["Small City", /\b(small (city|town)|quiet)\b/],
  ["Mid-Size City", /\b(mid|medium)([- ]?sized?)? city\b/],
];
const SIZE_KEYWORDS: [SizeCategory, RegExp][] = [
  ["Large", /\b(large|big|huge) (school|university|campus)\b/],
  ["Small", /\bsmall (school|university|campus|class(es)?)\b/],
  ["Medium", /\b(mid|medium)([- ]?sized?)? (school|university|campus)\b/],
];

const NEGATED = /\b(don'?t|do not|doesn'?t|does not|isn'?t|not|no|never|hate|avoid)\b/;
const UNIMPORTANT =
  /\b(don'?t|do not|doesn'?t|does not|isn'?t|not|no|never)\b.*\b(care|matter|important|priority|concern|worried|interested|issue|into)\b/;

/** Works clause by clause, so "not X, but Y" reads correctly and later statements override earlier ones. */
function heuristicParse(message: string): InterpretedPreferences {
  const clauses = message
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .split(/[.,;!?\n]+|\b(?:but|so|actually)\b/)
    .map((clause) => clause.replace(/\bthan\b.*/, ""));

  const lastMentioned = <T extends string>(options: [T, RegExp][]): T | "NO_PREFERENCE" =>
    clauses
      .filter((clause) => !NEGATED.test(clause))
      .map((clause) => options.find(([, keywords]) => keywords.test(clause))?.[0])
      .findLast((value) => value !== undefined) ?? "NO_PREFERENCE";

  const importance = (keywords: RegExp) => {
    const clause = clauses.findLast((c) => keywords.test(c));
    if (clause === undefined) return 3;
    return UNIMPORTANT.test(clause) ? 1 : 5;
  };

  return {
    preferences: {
      category: lastMentioned(CATEGORY_KEYWORDS),
      setting: lastMentioned(SETTING_KEYWORDS),
      size: lastMentioned(SIZE_KEYWORDS),
      coopImportance: importance(/\b(co-?op|internships?|work experience)\b/),
      researchImportance: importance(/\bresearch\b/),
      socialLifeImportance: importance(/\b(social life|school spirit|part(y|ies|ying)|campus life|clubs)\b/),
      affordabilityImportance: importance(/\b(affordab(le|ility)|cheap(er)?|budget|tuition|costs?)\b/),
    },
    reply:
      "I can only pick up keywords right now, so I may have missed some details. Try naming a field of study, city size, or priorities like co-op or tuition, or answer the questions below instead.",
  };
}

const PREFERENCES_JSON_SCHEMA = z.toJSONSchema(PreferencesSchema);

export async function interpretPreferencesFromText(message: string): Promise<InterpretedPreferences> {
  const client = getGeminiClient();
  if (!client) return heuristicParse(message);

  try {
    const response = await withGeminiRetry(() =>
      client.models.generateContent({
        model: GEMINI_MODEL,
        contents: message.slice(0, 2000),
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseJsonSchema: PREFERENCES_JSON_SCHEMA,
          maxOutputTokens: 800,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
      }),
    );

    const text = response.text;
    if (!text) throw new Error("Empty response from model");

    const { reply, ...preferences } = PreferencesSchema.parse(JSON.parse(text));
    if (!reply.trim()) throw new Error("Empty reply from model");
    return { preferences: preferences as Preferences, reply };
  } catch (err) {
    console.error("[gemini] interpretPreferencesFromText failed, using heuristic fallback:", err);
    return heuristicParse(message);
  }
}

export type ChatTurn = { role: "user" | "assistant"; text: string };

/**
 * Multi-turn version: reads the whole conversation so far (not just the
 * latest message) so preferences carry forward and can be refined turn by
 * turn, e.g. "actually I don't care about research after all".
 */
export async function interpretPreferencesFromChat(history: ChatTurn[]): Promise<InterpretedPreferences> {
  const userText = history
    .filter((m) => m.role === "user")
    .map((m) => m.text)
    .join(". ");
  const client = getGeminiClient();
  if (!client) return heuristicParse(userText);

  try {
    const contents = history.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.text.slice(0, 2000) }],
    }));

    const response = await withGeminiRetry(() =>
      client.models.generateContent({
        model: GEMINI_MODEL,
        contents,
        config: {
          systemInstruction: CHAT_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseJsonSchema: PREFERENCES_JSON_SCHEMA,
          maxOutputTokens: 800,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
      }),
    );

    const text = response.text;
    if (!text) throw new Error("Empty response from model");

    const { reply, ...preferences } = PreferencesSchema.parse(JSON.parse(text));
    if (!reply.trim()) throw new Error("Empty reply from model");
    return { preferences: preferences as Preferences, reply };
  } catch (err) {
    console.error("[gemini] interpretPreferencesFromChat failed, using heuristic fallback:", err);
    return heuristicParse(userText);
  }
}
