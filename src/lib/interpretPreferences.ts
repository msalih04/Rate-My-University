import { ThinkingLevel } from "@google/genai";
import { z } from "zod";
import { getGeminiClient, GEMINI_MODEL, withGeminiRetry } from "@/lib/gemini";
import { PROGRAM_CATEGORIES, PROGRAM_CATEGORY_LABELS, SETTINGS, SIZE_CATEGORIES, type ProgramCategory } from "@/lib/categories";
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

For coopImportance, researchImportance, socialLifeImportance, and affordabilityImportance, infer a 1-5 importance score from context (1 = not mentioned/not important, 3 = neutral/default, 5 = clearly a top priority). Don't assume high importance for anything the student didn't actually signal.`;

const SYSTEM_PROMPT = `You help Ontario high school students describe, in their own words, what they're looking for in a university. Read their free-text message and extract structured preferences.

${PREFERENCE_FIELDS_PROMPT}

Write "reply" as a short, friendly sentence or two reflecting back what you picked up, as if you're a helpful admissions counselor confirming you understood them.`;

const CHAT_SYSTEM_PROMPT = `You are a friendly Ontario university admissions counselor having an ongoing back-and-forth chat with a high school student to understand what they're looking for. Read the full conversation history and extract the student's cumulative preferences from everything they've said so far — a later message can update or override an earlier one.

${PREFERENCE_FIELDS_PROMPT}

The student can type whatever they want, so treat this as a real conversation, not a form: if you're missing a piece of information you're curious about, ask a short, natural follow-up question in "reply". If you feel you understand them well enough already, say so and mention they can click "Show my matches" whenever they're ready, or ask if there's anything else they'd like to add. Keep "reply" to 1-3 conversational sentences.`;

function heuristicParse(message: string): InterpretedPreferences {
  const text = message.toLowerCase();

  let category: string = "NO_PREFERENCE";
  for (const c of PROGRAM_CATEGORIES) {
    const label = PROGRAM_CATEGORY_LABELS[c as ProgramCategory].toLowerCase();
    if (text.includes(label) || text.includes(c.toLowerCase().replace(/_/g, " "))) {
      category = c;
      break;
    }
  }
  if (category === "NO_PREFERENCE") {
    if (/\b(cs|coding|programming|software)\b/.test(text)) category = "COMPUTER_SCIENCE";
    else if (/\bnursing|nurse\b/.test(text)) category = "HEALTH_SCIENCES";
    else if (/\bbiz|commerce|finance|marketing\b/.test(text)) category = "BUSINESS";
  }

  let setting: string = "NO_PREFERENCE";
  if (/\bbig city|downtown|urban|toronto\b/.test(text)) setting = "Big City";
  else if (/\bsmall city|small town|quiet\b/.test(text)) setting = "Small City";
  else if (/\bmid-size|mid size|medium city\b/.test(text)) setting = "Mid-Size City";

  let size: string = "NO_PREFERENCE";
  if (/\blarge school|big school|big university\b/.test(text)) size = "Large";
  else if (/\bsmall school|small university|small class\b/.test(text)) size = "Small";
  else if (/\bmedium school|medium-sized\b/.test(text)) size = "Medium";

  const NEGATION_PREFIX = /(don'?t|do not|doesn'?t|not really|not that|no preference|don'?t care|indifferent about|not (very )?important|not a priority)[\s\w]{0,15}$/;
  const score = (keywords: RegExp) => {
    const match = keywords.exec(text);
    if (!match) return 3;
    const before = text.slice(0, match.index);
    return NEGATION_PREFIX.test(before) ? 1 : 5;
  };
  const coopImportance = score(/\bco-?op|internship|work experience\b/);
  const researchImportance = score(/\bresearch\b/);
  const socialLifeImportance = score(/\bsocial life|school spirit|parties|campus life|clubs\b/);
  const affordabilityImportance = score(/\baffordab(le|ility)|cheap|budget|tuition|cost\b/);

  return {
    preferences: {
      category: category as Preferences["category"],
      setting: setting as Preferences["setting"],
      size: size as Preferences["size"],
      coopImportance,
      researchImportance,
      socialLifeImportance,
      affordabilityImportance,
    },
    reply:
      "Thanks! I picked up what I could from your message. Note this quick keyword-based reading is a fallback because no GEMINI_API_KEY is configured, so it's less precise than the full AI version.",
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
    if (!text) return heuristicParse(message);

    const parsed = PreferencesSchema.safeParse(JSON.parse(text));
    if (!parsed.success) return heuristicParse(message);

    const { reply, ...preferences } = parsed.data;
    return { preferences: preferences as Preferences, reply };
  } catch (err) {
    console.error("[gemini] interpretPreferencesFromText failed, using heuristic fallback:", err);
    return heuristicParse(message);
  }
}

export type ChatTurn = { role: "user" | "assistant"; text: string };

const MAX_CHAT_HISTORY_TURNS = 20;

/**
 * Multi-turn version: reads the whole conversation so far (not just the
 * latest message) so preferences carry forward and can be refined turn by
 * turn, e.g. "actually I don't care about research after all".
 */
export async function interpretPreferencesFromChat(history: ChatTurn[]): Promise<InterpretedPreferences> {
  const lastUserText = [...history].reverse().find((m) => m.role === "user")?.text ?? "";
  const client = getGeminiClient();
  if (!client) {
    const allUserText = history
      .filter((m) => m.role === "user")
      .map((m) => m.text)
      .join(". ");
    return heuristicParse(allUserText || lastUserText);
  }

  try {
    const contents = history.slice(-MAX_CHAT_HISTORY_TURNS).map((m) => ({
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
    if (!text) return heuristicParse(lastUserText);

    const parsed = PreferencesSchema.safeParse(JSON.parse(text));
    if (!parsed.success) return heuristicParse(lastUserText);

    const { reply, ...preferences } = parsed.data;
    return { preferences: preferences as Preferences, reply };
  } catch (err) {
    console.error("[gemini] interpretPreferencesFromChat failed, using heuristic fallback:", err);
    return heuristicParse(lastUserText);
  }
}
