import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { upsertUserFromIdToken, SESSION_COOKIE, REFRESH_COOKIE } from "@/lib/session";

const ACCESS_TOKEN_MAX_AGE = 60 * 60; // 1 hour, matches Cognito's default access token lifetime
const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 30; // 30 days, matches Cognito's default refresh token lifetime

export async function POST(request: Request) {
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
  const secure = process.env.NODE_ENV === "production";
  store.set(SESSION_COOKIE, accessToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_TOKEN_MAX_AGE,
  });
  store.set(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });

  return NextResponse.json({ email: user.email, displayName: user.displayName });
}
