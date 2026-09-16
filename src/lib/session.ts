import "server-only";
import { cookies } from "next/headers";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { CognitoIdentityProviderClient, InitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = "rmu_session";
export const REFRESH_COOKIE = "rmu_refresh";

function userPoolId() {
  return process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID;
}
function clientId() {
  return process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
}
function region() {
  // Cognito user pool IDs are formatted "<region>_<id>", e.g. "us-east-1_AbCdEfGhI".
  return userPoolId()?.split("_")[0];
}

export function isCognitoConfigured(): boolean {
  return Boolean(userPoolId() && clientId());
}

let accessVerifier: ReturnType<typeof CognitoJwtVerifier.create> | null = null;
let idVerifier: ReturnType<typeof CognitoJwtVerifier.create> | null = null;

function getAccessVerifier() {
  const pool = userPoolId();
  const client = clientId();
  if (!pool || !client) return null;
  if (!accessVerifier) {
    accessVerifier = CognitoJwtVerifier.create({ userPoolId: pool, tokenUse: "access", clientId: client });
  }
  return accessVerifier;
}

function getIdVerifier() {
  const pool = userPoolId();
  const client = clientId();
  if (!pool || !client) return null;
  if (!idVerifier) {
    idVerifier = CognitoJwtVerifier.create({ userPoolId: pool, tokenUse: "id", clientId: client });
  }
  return idVerifier;
}

/** Verifies an ID token and upserts the matching local User row. Called right after sign-in. */
export async function upsertUserFromIdToken(idToken: string) {
  const verifier = getIdVerifier();
  if (!verifier) throw new Error("Accounts aren't configured on this deployment yet.");

  const payload = await verifier.verify(idToken);
  const email = typeof payload.email === "string" ? payload.email : undefined;
  if (!email) throw new Error("Token did not include an email claim.");

  return prisma.user.upsert({
    where: { cognitoSub: payload.sub },
    update: { email },
    create: { cognitoSub: payload.sub, email },
  });
}

/** Reads the session cookie, verifies it, and returns the matching local user (or null). */
export async function getSessionUser() {
  const verifier = getAccessVerifier();
  if (!verifier) return null;

  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const payload = await verifier.verify(token);
    return await prisma.user.findUnique({ where: { cognitoSub: payload.sub } });
  } catch {
    return null;
  }
}

/** Exchanges a refresh token for a new access token (server-side, no SRP needed for this flow). */
export async function refreshAccessToken(refreshToken: string): Promise<string | null> {
  const client = clientId();
  const awsRegion = region();
  if (!client || !awsRegion) return null;

  const sdk = new CognitoIdentityProviderClient({ region: awsRegion });
  try {
    const result = await sdk.send(
      new InitiateAuthCommand({
        AuthFlow: "REFRESH_TOKEN_AUTH",
        ClientId: client,
        AuthParameters: { REFRESH_TOKEN: refreshToken },
      }),
    );
    return result.AuthenticationResult?.AccessToken ?? null;
  } catch {
    return null;
  }
}
