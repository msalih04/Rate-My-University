import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { refreshAccessToken, SESSION_COOKIE, REFRESH_COOKIE } from "@/lib/session";

const ACCESS_TOKEN_MAX_AGE = 60 * 60;

export async function POST() {
  const store = await cookies();
  const refreshToken = store.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) {
    return NextResponse.json({ error: "No session to refresh." }, { status: 401 });
  }

  const newAccessToken = await refreshAccessToken(refreshToken);
  if (!newAccessToken) {
    store.delete(SESSION_COOKIE);
    store.delete(REFRESH_COOKIE);
    return NextResponse.json({ error: "Session expired, please sign in again." }, { status: 401 });
  }

  store.set(SESSION_COOKIE, newAccessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_TOKEN_MAX_AGE,
  });

  return NextResponse.json({ ok: true });
}
