import { NextResponse } from "next/server";
import { getOrRefreshSessionUser, isCognitoConfigured } from "@/lib/session";

export async function GET() {
  const { user, refreshed } = await getOrRefreshSessionUser();
  return NextResponse.json({
    configured: isCognitoConfigured(),
    refreshed,
    user: user ? { email: user.email, displayName: user.displayName } : null,
  });
}
