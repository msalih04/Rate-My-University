import { GoogleGenAI } from "@google/genai";

let client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) return null;
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

// gemini-2.5-flash: fast + cheap (free tier eligible), plenty capable for
// short structured-extraction and summary-writing tasks like ours.
export const GEMINI_MODEL = "gemini-2.5-flash";
