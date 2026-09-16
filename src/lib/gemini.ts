import { ApiError, GoogleGenAI } from "@google/genai";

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

/**
 * The free tier occasionally returns 503 UNAVAILABLE ("high demand, try
 * again later") — a genuinely transient condition, not a bug. One short
 * retry clears most of them instead of immediately falling back to the
 * heuristic parser.
 */
export async function withGeminiRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof ApiError && err.status === 503) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return fn();
    }
    throw err;
  }
}
