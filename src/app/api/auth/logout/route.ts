import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isCognitoConfigured, revokeRefreshToken, SESSION_COOKIE, REFRESH_COOKIE } from "@/lib/session";

export async function POST() {
  const store = await cookies();
  const refreshToken = store.get(REFRESH_COOKIE)?.value;
  store.delete(SESSION_COOKIE);
  store.delete(REFRESH_COOKIE);

  if (refreshToken && isCognitoConfigured()) {
    // Signing out of this browser should work even if Cognito can't be reached.
    await revokeRefreshToken(refreshToken).catch((err) => console.error("[auth] Failed to revoke session:", err));
  }
  return NextResponse.json({ ok: true });
}
