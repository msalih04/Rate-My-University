import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  upsertUserFromIdToken,
  sessionCookieOptions,
  ACCESS_TOKEN_MAX_AGE,
  REFRESH_TOKEN_MAX_AGE,
  REFRESH_COOKIE,
  SESSION_COOKIE,
} from "@/lib/session";

export async function POST(request: Request) {
  // Other sites can't send JSON here without a CORS preflight, so they can't sign a visitor into another account.
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return NextResponse.json({ error: "Expected JSON." }, { status: 415 });
  }

  const body = await request.json().catch(() => null);
  const idToken = (body as Record<string, unknown> | null)?.idToken;
  const accessToken = (body as Record<string, unknown> | null)?.accessToken;
  const refreshToken = (body as Record<string, unknown> | null)?.refreshToken;

  if (typeof idToken !== "string" || typeof accessToken !== "string" || typeof refreshToken !== "string") {
    return NextResponse.json({ error: "Missing tokens." }, { status: 400 });
  }

  let user;
  try {
    user = await upsertUserFromIdToken(idToken);
  } catch (err) {
    console.error("[auth] Failed to verify sign-in / upsert user:", err);
    return NextResponse.json({ error: "Could not verify your sign-in. Please try again." }, { status: 401 });
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, accessToken, sessionCookieOptions(ACCESS_TOKEN_MAX_AGE));
  store.set(REFRESH_COOKIE, refreshToken, sessionCookieOptions(REFRESH_TOKEN_MAX_AGE));

  return NextResponse.json({ email: user.email, displayName: user.displayName });
}
