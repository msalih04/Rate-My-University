import { GoogleGenAI } from "@google/genai";

let client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) return null;
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

// gemini-2.5-flash was retired (404s as of the API's own error message,
// which points to this replacement) — gemini-flash-latest tracks whatever
// the current flash model is, so it won't go stale the same way again.
export const GEMINI_MODEL = "gemini-flash-latest";
