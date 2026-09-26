import { ApiError, GoogleGenAI } from "@google/genai";

let client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) return null;
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

// gemini-2.5-flash was retired (404 from the API). gemini-3.6-flash worked
// but its free tier only allows 20 requests/day, exhausted almost
// immediately during real testing. gemini-2.5-flash-lite's free tier is
// far more generous (roughly 1,000 requests/day), much better suited to
// an interactive chat feature.
export const GEMINI_MODEL = "gemini-2.5-flash-lite";

/**
 * The free tier occasionally returns 503 UNAVAILABLE ("high demand, try
 * again later"), a genuinely transient condition, not a bug. One short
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
