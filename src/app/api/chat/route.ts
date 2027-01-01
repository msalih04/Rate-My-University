import { NextResponse } from "next/server";
import { interpretPreferencesFromChat, type ChatTurn } from "@/lib/interpretPreferences";
import { NEUTRAL_PREFERENCES, PreferencesSchema } from "@/lib/preferences";
import { checkRate, getClientIp } from "@/lib/rateLimit";

const MAX_MESSAGES = 100;

function isValidHistory(body: unknown): body is ChatTurn[] {
  if (!Array.isArray(body) || body.length === 0 || body.length > MAX_MESSAGES) return false;
  return body.every((m) => {
    if (!m || typeof m !== "object") return false;
    const { role, text } = m as Record<string, unknown>;
    return (role === "user" || role === "assistant") && typeof text === "string" && text.trim().length > 0 && text.length <= 2000;
  });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!(await checkRate("chat", ip))) {
    return NextResponse.json({ error: "Too many messages. Please slow down and try again shortly." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const { messages, preferences: known = NEUTRAL_PREFERENCES } = (body ?? {}) as Record<string, unknown>;
  if (!isValidHistory(messages)) {
    // Temporary: shows how many addresses the hosting adds, to confirm PROXIES_AFTER_VISITOR in rateLimit.ts.
    const hops = request.headers.get("x-forwarded-for")?.split(",").length ?? 0;
    return NextResponse.json({ error: "Invalid message history." }, { status: 400, headers: { "X-Hops": String(hops) } });
  }
  if (messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "The last message must be from the user." }, { status: 400 });
  }

  const current = PreferencesSchema.safeParse(known);
  if (!current.success) {
    return NextResponse.json({ error: "Invalid preferences." }, { status: 400 });
  }

  const { preferences, reply } = await interpretPreferencesFromChat(messages, current.data, await checkRate("ai", ip));
  return NextResponse.json({ reply, understood: preferences });
}
