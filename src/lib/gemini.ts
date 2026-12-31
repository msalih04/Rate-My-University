import { ApiError, GoogleGenAI } from "@google/genai";

let client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) return null;
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { timeout: 15_000 } });
  }
  return client;
}

// gemini-2.5-flash and gemini-2.5-flash-lite were both retired (404 from
// the API, Google's error message points at gemini-3.5-flash-lite as the
// replacement). gemini-3.6-flash also works but its free tier only allows
// 20 requests/day, exhausted almost immediately during real testing.
// gemini-3.5-flash-lite's free tier allows 500 requests/day, much better
// suited to an interactive chat feature.
export const GEMINI_MODEL = "gemini-3.5-flash-lite";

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
