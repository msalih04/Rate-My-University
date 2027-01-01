import "server-only";
import { cookies } from "next/headers";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  NotAuthorizedException,
  RevokeTokenCommand,
} from "@aws-sdk/client-cognito-identity-provider";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = "rmu_session";
export const REFRESH_COOKIE = "rmu_refresh";

export const ACCESS_TOKEN_MAX_AGE = 60 * 60; // 1 hour, matches Cognito's default access token lifetime
export const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 30; // 30 days, matches Cognito's default refresh token lifetime

export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  } as const;
}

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

async function findUserByAccessToken(token: string) {
  const payload = await getAccessVerifier()
    ?.verify(token)
    .catch(() => null);
  return payload ? prisma.user.findUnique({ where: { cognitoSub: payload.sub } }) : null;
}

/** Reads the session cookie, verifies it, and returns the matching local user (or null). */
export async function getSessionUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? findUserByAccessToken(token) : null;
}

/**
 * Like getSessionUser, but renews an expired access token from the refresh cookie.
 * Route handlers only: server components can't set cookies.
 */
export async function getOrRefreshSessionUser() {
  const user = await getSessionUser();
  if (user) return { user, refreshed: false };

  const store = await cookies();
  const refreshToken = store.get(REFRESH_COOKIE)?.value;
  if (!refreshToken || !isCognitoConfigured()) return { user: null, refreshed: false };

  let accessToken: string | undefined;
  try {
    accessToken = await refreshAccessToken(refreshToken);
  } catch (err) {
    // Only a rejected token ends the session. A network blip shouldn't sign anyone out.
    if (err instanceof NotAuthorizedException) {
      store.delete(SESSION_COOKIE);
      store.delete(REFRESH_COOKIE);
    } else {
      console.error("[auth] Failed to refresh session:", err);
    }
  }

  const refreshedUser = accessToken ? await findUserByAccessToken(accessToken) : null;
  if (!accessToken || !refreshedUser) return { user: null, refreshed: false };

  store.set(SESSION_COOKIE, accessToken, sessionCookieOptions(ACCESS_TOKEN_MAX_AGE));
  return { user: refreshedUser, refreshed: true };
}

/** Ends the session at Cognito too, so copied cookies can't be used to stay signed in. */
export async function revokeRefreshToken(refreshToken: string): Promise<void> {
  const sdk = new CognitoIdentityProviderClient({ region: region() });
  await sdk.send(new RevokeTokenCommand({ Token: refreshToken, ClientId: clientId() }));
}

/** Exchanges a refresh token for a new access token (server-side, no SRP needed for this flow). */
async function refreshAccessToken(refreshToken: string): Promise<string | undefined> {
  const sdk = new CognitoIdentityProviderClient({ region: region() });
  const result = await sdk.send(
    new InitiateAuthCommand({
      AuthFlow: "REFRESH_TOKEN_AUTH",
      ClientId: clientId(),
      AuthParameters: { REFRESH_TOKEN: refreshToken },
    }),
  );
  return result.AuthenticationResult?.AccessToken;
}
