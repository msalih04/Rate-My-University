import { ApiError, GoogleGenAI } from "@google/genai";

let client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) return null;
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

// gemini-2.5-flash was retired (404 from the API). Pinned to the specific
// version the API's own error message pointed to — gemini-flash-latest
// (the auto-tracking alias) was hitting persistent 503 "high demand"
// errors, possibly from concentrated traffic on the alias itself.
export const GEMINI_MODEL = "gemini-3.6-flash";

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
