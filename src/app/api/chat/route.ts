import { NextResponse } from "next/server";
import { interpretPreferencesFromChat, type ChatTurn } from "@/lib/interpretPreferences";
import { checkChatRate, getClientIp } from "@/lib/rateLimit";

const MAX_MESSAGES = 40;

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
  if (!checkChatRate(ip)) {
    return NextResponse.json({ error: "Too many messages — please slow down and try again shortly." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const messages = (body as Record<string, unknown> | null)?.messages;
  if (!isValidHistory(messages)) {
    return NextResponse.json({ error: "Invalid message history." }, { status: 400 });
  }
  if (messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "The last message must be from the user." }, { status: 400 });
  }

  const { preferences, reply } = await interpretPreferencesFromChat(messages);
  return NextResponse.json({ reply, understood: preferences });
}
