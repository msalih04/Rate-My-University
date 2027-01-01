import { ThinkingLevel } from "@google/genai";
import { z } from "zod";
import { getGeminiClient, GEMINI_MODEL, withGeminiRetry } from "@/lib/gemini";
import { PROGRAM_CATEGORIES, PROGRAM_CATEGORY_LABELS, SETTINGS, SIZE_CATEGORIES, type ProgramCategory, type Setting, type SizeCategory } from "@/lib/categories";
import { MAX_PROGRAM_LENGTH, NEUTRAL_PREFERENCES, PreferencesSchema } from "@/lib/preferences";
import type { Preferences } from "@/lib/recommend";

const AiReplySchema = PreferencesSchema.extend({
  program: z
    .string()
    .describe('A specific program they named, such as "nursing" or "civil engineering". Empty if they only gave a broad field.'),
  reply: z.string().describe("Your conversational reply to the student's latest message."),
});

export type InterpretedPreferences = {
  preferences: Preferences;
  reply: string;
};

const CHAT_SYSTEM_PROMPT = `You are Compass, a friendly guide that helps high school students find a good fit among seven Ontario universities: Waterloo, Toronto, McMaster, Guelph, Toronto Metropolitan (TMU), Queen's, and Wilfrid Laurier.

Update the student's preferences from their LATEST message. You are given their current preferences. Return every value unchanged unless the latest message clearly changes it. Questions, thanks, small talk, and naming a school are not preferences.

Fields of study: ${PROGRAM_CATEGORIES.map((c) => `${c} (${PROGRAM_CATEGORY_LABELS[c]})`).join(", ")}, or NO_PREFERENCE if they're undecided. Architecture belongs to ARTS_HUMANITIES. When the field changes, change "program" too.
Campus settings: ${SETTINGS.join(", ")}, or NO_PREFERENCE.
School sizes: ${SIZE_CATEGORIES.join(", ")}, or NO_PREFERENCE.
The four importance scores: 1 = they said it doesn't matter, 3 = neutral or not mentioned, 5 = clearly a top priority.

Your reply:
- 1 to 3 conversational sentences, in the student's language. Never use em dashes.
- Ask a short follow-up question if something useful is missing. Once you understand them well enough, tell them they can click "Show my matches".
- The matches do take each school's average tuition, co-op strength, research, and campus life into account, so don't say you lack those.
- You don't have admission averages, deadlines, scholarships, residence details, or other schools. Say so plainly and suggest the university's own website or a guidance counsellor. Never state facts about a school.
- If a student sounds hopeless or in distress, put that first: be kind, and suggest talking to someone they trust or contacting Kids Help Phone (call 1-800-668-6868 or text 686868, free and open 24/7 in Canada).`;

const CATEGORY_KEYWORDS: [ProgramCategory, RegExp][] = [
  ["ENGINEERING", /\bengin\w*/],
  ["COMPUTER_SCIENCE", /\b((computer|data) science|comp ?sci|cs|coding|programming|software|computers?)\b/],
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

const PROGRAM_KEYWORDS: [string, RegExp][] = [
  ["nursing", /\bnurs(e|ing)\b/],
  ["pharmacy", /\bpharmacy\b/],
  ["kinesiology", /\bkinesiology\b/],
  ["architecture", /\barchitecture\b/],
  ["psychology", /\bpsych(ology)?\b/],
  ["economics", /\beconomics\b/],
  ["political science", /\bpolitical (science|studies)\b/],
  ["criminology", /\bcriminology\b/],
  ["social work", /\bsocial work\b/],
  ["journalism", /\bjournalism\b/],
  ["music", /\bmusic\b/],
  ["fashion", /\bfashion\b/],
  ["food science", /\bfood science\b/],
  ...["software", "mechanical", "civil", "electrical", "chemical"].map((type): [string, RegExp] => [
    `${type} engineering`,
    new RegExp(`\\b${type} engin`),
  ]),
];

const NEGATED = /\b(don'?t|do not|doesn'?t|does not|isn'?t|not|no|never|hate|avoid|without|far from|away from|outside)\b/;
const UNIMPORTANT =
  /\b(don'?t|do not|doesn'?t|does not|isn'?t|not|no|never)\b.*\b(care|matter|important|priority|concern|worried|interested|issue|into)\b/;

/** Works clause by clause, so "not X, but Y" reads correctly and later statements override earlier ones. */
function updateFromKeywords(message: string, current: Preferences): InterpretedPreferences {
  const clauses = message
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .split(/[.,;!?\n]+|\b(?:but|so|actually)\b/)
    .map((clause) => clause.replace(/\bthan\b.*/, ""));

  const choose = <T extends string, Empty extends string>(options: [T, RegExp][], start: T | Empty, empty: Empty) =>
    clauses.reduce<T | Empty>((value, clause) => {
      const mentioned = options.find(([, keywords]) => keywords.test(clause))?.[0];
      if (!mentioned) return value;
      if (!NEGATED.test(clause)) return mentioned;
      return mentioned === value ? empty : value;
    }, start);

  // For things students say they don't want, like "no research". Cost is different: "don't want high tuition" means it matters.
  const importance = (keywords: RegExp, start: number, unwantedCounts = true) => {
    const clause = clauses.findLast((c) => keywords.test(c));
    if (clause === undefined) return start;
    return UNIMPORTANT.test(clause) || (unwantedCounts && NEGATED.test(clause)) ? 1 : 5;
  };

  const category = choose(CATEGORY_KEYWORDS, current.category, "NO_PREFERENCE");
  const sameField = category === current.category && !clauses.some((c) => CATEGORY_KEYWORDS.some(([, k]) => k.test(c)));

  return {
    preferences: {
      category,
      program: choose<string, "">(PROGRAM_KEYWORDS, sameField ? (current.program ?? "") : "", ""),
      setting: choose(SETTING_KEYWORDS, current.setting, "NO_PREFERENCE"),
      size: choose(SIZE_KEYWORDS, current.size, "NO_PREFERENCE"),
      coopImportance: importance(/\b(co-?op|internships?|work experience)\b/, current.coopImportance),
      researchImportance: importance(/\bresearch\b/, current.researchImportance),
      socialLifeImportance: importance(
        /\b(social life|school spirit|part(y|ies|ying)|campus life|clubs)\b/,
        current.socialLifeImportance,
      ),
      affordabilityImportance: importance(
        /\b(afford(able|ability)?|cheap(er)?|budget|tuition|costs?)\b/,
        current.affordabilityImportance,
        false,
      ),
    },
    reply:
      "I can only pick up keywords right now, so I may have missed some details. Try naming a field of study, city size, or priorities like co-op or tuition, or answer the questions below instead.",
  };
}

const AI_REPLY_JSON_SCHEMA = z.toJSONSchema(AiReplySchema);
const MAX_REPLY_LENGTH = 1500;

export type ChatTurn = { role: "user" | "assistant"; text: string };

/** Updates the student's current preferences from their latest message, with the earlier conversation as context. */
export async function interpretPreferencesFromChat(
  history: ChatTurn[],
  current: Preferences = NEUTRAL_PREFERENCES,
  useAi = true,
): Promise<InterpretedPreferences> {
  const latest = history.findLast((m) => m.role === "user")?.text ?? "";
  const client = useAi ? getGeminiClient() : null;
  if (!client) return updateFromKeywords(latest, current);

  try {
    const response = await withGeminiRetry(() =>
      client.models.generateContent({
        model: GEMINI_MODEL,
        contents: history.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.text }] })),
        config: {
          systemInstruction: `${CHAT_SYSTEM_PROMPT}\n\nCurrent preferences: ${JSON.stringify({ ...NEUTRAL_PREFERENCES, ...current })}`,
          responseMimeType: "application/json",
          responseJsonSchema: AI_REPLY_JSON_SCHEMA,
          maxOutputTokens: 800,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
      }),
    );

    const text = response.text;
    if (!text) throw new Error("Empty response from model");

    const { reply, program, ...preferences } = AiReplySchema.parse(JSON.parse(text));
    if (!reply.trim()) throw new Error("Empty reply from model");
    return {
      preferences: { ...preferences, program: program.trim().slice(0, MAX_PROGRAM_LENGTH) },
      reply: reply.slice(0, MAX_REPLY_LENGTH),
    };
  } catch (err) {
    console.error("[gemini] interpretPreferencesFromChat failed, using heuristic fallback:", err);
    return updateFromKeywords(latest, current);
  }
}
