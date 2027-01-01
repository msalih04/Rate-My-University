import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Preferences } from "@/lib/recommend";

const gemini = vi.hoisted(() => ({ generateContent: vi.fn(), enabled: false }));
vi.mock("@/lib/gemini", () => ({
  GEMINI_MODEL: "test-model",
  getGeminiClient: () => (gemini.enabled ? { models: { generateContent: gemini.generateContent } } : null),
  withGeminiRetry: (fn: () => unknown) => fn(),
}));

import { NEUTRAL_PREFERENCES } from "@/lib/preferences";
import { interpretPreferencesFromChat, type ChatTurn } from "@/lib/interpretPreferences";

const user = (text: string): ChatTurn => ({ role: "user", text });
const assistant = (text: string): ChatTurn => ({ role: "assistant", text });

beforeEach(() => {
  gemini.enabled = false;
  gemini.generateContent.mockReset();
});

describe("keyword fallback", () => {
  it.each<[string, Partial<Preferences>]>([
    ["I want to study computer science in a big city", { category: "COMPUTER_SCIENCE", setting: "Big City" }],
    ["I like psychology", { category: "SOCIAL_SCIENCES" }],
    ["I want to be a teacher", { category: "EDUCATION" }],
    ["My high school education was good, I want nursing", { category: "HEALTH_SCIENCES" }],
    ["I'm undecided", { category: "NO_PREFERENCE" }],
    ["a mid-sized school", { size: "Medium", setting: "NO_PREFERENCE" }],
    ["a medium-sized city", { setting: "Mid-Size City", size: "NO_PREFERENCE" }],
    ["a suburban campus", { setting: "NO_PREFERENCE" }],
  ])("understands %j", async (text, expected) => {
    expect((await interpretPreferencesFromChat([user(text)])).preferences).toMatchObject(expected);
  });

  it.each<[string, Partial<Preferences>]>([
    ["co-op is not important to me", { coopImportance: 1 }],
    ["I don\u2019t care about co-op", { coopImportance: 1 }],
    ["tuition doesn't matter", { affordabilityImportance: 1 }],
    ["I don't want high tuition", { affordabilityImportance: 5 }],
    ["I don't want a big city", { setting: "NO_PREFERENCE" }],
    ["I don't want to study engineering, I want business", { category: "BUSINESS" }],
    ["I'd rather have a small city than a big city", { setting: "Small City" }],
  ])("doesn't reverse the meaning of %j", async (text, expected) => {
    expect((await interpretPreferencesFromChat([user(text)])).preferences).toMatchObject(expected);
  });

  const known = { ...NEUTRAL_PREFERENCES, category: "BUSINESS", setting: "Big City", coopImportance: 5 } as const;
  const say = async (text: string, current: Preferences = known) =>
    (await interpretPreferencesFromChat([user("hi"), assistant("Hello!"), user(text)], current)).preferences;

  it("changes only what the latest message is about", async () => {
    expect(await say("actually a small town")).toEqual({ ...known, setting: "Small City" });
    expect(await say("ok sounds good, what next?")).toEqual(known);
  });

  it("drops a choice the student takes back", async () => {
    expect(await say("not business")).toMatchObject({ category: "NO_PREFERENCE", setting: "Big City" });
    expect(await say("far from a big city")).toMatchObject({ category: "BUSINESS", setting: "NO_PREFERENCE" });
  });

  it("keeps the specific program a student names, until they pick another field", async () => {
    const nursing = await say("I want to do nursing");
    expect(nursing).toMatchObject({ category: "HEALTH_SCIENCES", program: "nursing" });
    expect(await say("somewhere cheap", nursing)).toMatchObject({ program: "nursing" });
    expect(await say("I'd rather do engineering", nursing)).toMatchObject({ category: "ENGINEERING", program: "" });
  });

  it.each([
    ["no research please", { researchImportance: 1 }],
    ["I don't want to party", { socialLifeImportance: 1 }],
    ["I can't afford much", { affordabilityImportance: 5 }],
    ["data science", { category: "COMPUTER_SCIENCE" }],
    ["enginering", { category: "ENGINEERING" }],
  ])("understands %j", async (text, expected) => {
    expect(await say(text)).toMatchObject(expected);
  });

  it("treats anything unmentioned as neutral", async () => {
    const { preferences } = await interpretPreferencesFromChat([user("hello")]);
    expect(preferences).toMatchObject({ coopImportance: 3, researchImportance: 3, affordabilityImportance: 3 });
  });
});

describe("with Gemini", () => {
  const answer = {
    category: "ENGINEERING",
    program: "civil engineering",
    setting: "Small City",
    size: "Small",
    coopImportance: 4,
    researchImportance: 3,
    socialLifeImportance: 3,
    affordabilityImportance: 3,
    reply: "Great choice!",
  };

  beforeEach(() => {
    gemini.enabled = true;
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("leaves Gemini alone once a visitor has used their share", async () => {
    gemini.generateContent.mockClear();
    const { preferences } = await interpretPreferencesFromChat([user("I want business")], NEUTRAL_PREFERENCES, false);
    expect(preferences.category).toBe("BUSINESS");
    expect(gemini.generateContent).not.toHaveBeenCalled();
  });

  it("uses the model's answer and sends the whole conversation", async () => {
    gemini.generateContent.mockResolvedValue({ text: JSON.stringify(answer) });
    const history = Array.from({ length: 61 }, (_, i) => (i % 2 ? assistant("ok") : user(`message ${i}`)));

    const result = await interpretPreferencesFromChat(history, { ...NEUTRAL_PREFERENCES, size: "Large" });

    expect(result).toMatchObject({
      preferences: { category: "ENGINEERING", program: "civil engineering" },
      reply: "Great choice!",
    });
    const request = gemini.generateContent.mock.calls[0][0];
    expect(request.contents).toHaveLength(61);
    expect(request.config.systemInstruction).toContain('"size":"Large"');
  });

  it.each([
    ["the request fails", () => Promise.reject(new Error("503"))],
    ["the reply is cut off", () => Promise.resolve({ text: '{"category": "ENGI' })],
    ["the reply is empty", () => Promise.resolve({ text: "" })],
    ["a value is out of range", () => Promise.resolve({ text: JSON.stringify({ ...answer, coopImportance: 9 }) })],
  ])("falls back to keywords when %s", async (_, respond) => {
    gemini.generateContent.mockImplementation(respond);
    const current = { ...NEUTRAL_PREFERENCES, setting: "Small City", affordabilityImportance: 5 } as const;
    const result = await interpretPreferencesFromChat([user("I want business")], current);
    expect(result.preferences).toMatchObject({ ...current, category: "BUSINESS" });
    expect(result.reply).not.toContain("GEMINI_API_KEY");
    expect(console.error).toHaveBeenCalled();
  });
});
