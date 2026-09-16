import { NextResponse } from "next/server";
import { getSessionUser, isCognitoConfigured } from "@/lib/session";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({
    configured: isCognitoConfigured(),
    user: user ? { email: user.email, displayName: user.displayName } : null,
  });
}
