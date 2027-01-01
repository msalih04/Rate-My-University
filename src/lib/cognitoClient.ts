import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserAttribute,
  CognitoUserSession,
} from "amazon-cognito-identity-js";
import { SITE_NAME } from "@/lib/site";

// The library defaults to localStorage, where any script could read the tokens. The server keeps
// them in httpOnly cookies, so here they only need to last through signing in.
const values = new Map<string, string>();
const memory = {
  setItem: (key: string, value: string) => void values.set(key, value),
  getItem: (key: string) => values.get(key) ?? null,
  removeItem: (key: string) => void values.delete(key),
  clear: () => values.clear(),
};

/** Deletes tokens that earlier versions of this site left in localStorage. */
export function clearStoredTokens(): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("CognitoIdentityServiceProvider.")) localStorage.removeItem(key);
    }
  } catch {
    // Storage can be blocked, in which case nothing was stored either.
  }
}

export function isCognitoConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID && process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID);
}

function getPool(): CognitoUserPool {
  const UserPoolId = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID;
  const ClientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
  if (!UserPoolId || !ClientId) {
    throw new Error("Accounts aren't configured on this deployment yet.");
  }
  return new CognitoUserPool({ UserPoolId, ClientId, Storage: memory });
}

function getUser(email: string): CognitoUser {
  return new CognitoUser({ Username: email, Pool: getPool(), Storage: memory });
}

/** Removes the spaces authenticator apps and emails put in codes, like "123 456". */
export function cleanCode(code: string): string {
  return code.replace(/\s/g, "");
}

export function signUp(email: string, password: string): Promise<{ userSub: string; userConfirmed: boolean }> {
  return new Promise((resolve, reject) => {
    const attributes = [new CognitoUserAttribute({ Name: "email", Value: email })];
    getPool().signUp(email, password, attributes, [], (err, result) => {
      if (err || !result) return reject(err ?? new Error("Sign up failed."));
      resolve({ userSub: result.userSub, userConfirmed: result.userConfirmed });
    });
  });
}

export function confirmSignUp(email: string, code: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const user = getUser(email);
    user.confirmRegistration(code, true, (err) => (err ? reject(err) : resolve()));
  });
}

export function resendConfirmationCode(email: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const user = getUser(email);
    user.resendConfirmationCode((err) => (err ? reject(err) : resolve()));
  });
}

/** Emails a reset code. Resolves the same way for unknown emails, so it can't be used to check who has an account. */
export function requestPasswordReset(email: string): Promise<"sent" | "verify-first"> {
  return new Promise((resolve, reject) => {
    const user = getUser(email);
    user.forgotPassword({
      onSuccess: () => resolve("sent"),
      onFailure: (err) => {
        if (err.name === "UserNotFoundException") return resolve("sent");
        // Cognito only emails reset codes to verified addresses, so verify first.
        if (err.name === "InvalidParameterException" && /verified/i.test(err.message)) return resolve("verify-first");
        reject(err);
      },
    });
  });
}

/** True if the password is the account's current one. Any failure counts as no, leaving Cognito to decide. */
function isCurrentPassword(email: string, password: string): Promise<boolean> {
  return signIn(email, password).then(
    () => true,
    () => false,
  );
}

/** Refuses the current password here. Older ones are refused by Cognito's password history setting. */
export async function confirmPasswordReset(email: string, code: string, newPassword: string): Promise<void> {
  // Checked before the code is used, so the same code still works with a different password.
  if (await isCurrentPassword(email, newPassword)) {
    throw new Error("That's already your password. Please choose a new one.");
  }
  await new Promise<void>((resolve, reject) => {
    const user = getUser(email);
    user.confirmPassword(code, newPassword, {
      onSuccess: () => resolve(),
      onFailure: (err) =>
        reject(
          err.name === "PasswordHistoryPolicyViolationException"
            ? new Error("You've used that password before. Please choose a new one.")
            : err,
        ),
    });
  });
}

export type SignInResult =
  | { status: "SUCCESS"; session: CognitoUserSession }
  | { status: "MFA_SETUP_REQUIRED"; user: CognitoUser }
  | { status: "MFA_CODE_REQUIRED"; user: CognitoUser };

const UNSUPPORTED_SIGN_IN = "This account uses a sign-in method this site doesn't support yet.";

export function signIn(email: string, password: string): Promise<SignInResult> {
  return new Promise((resolve, reject) => {
    const user = getUser(email);
    const authDetails = new AuthenticationDetails({ Username: email, Password: password });
    user.authenticateUser(authDetails, {
      onSuccess: (session) => resolve({ status: "SUCCESS", session }),
      onFailure: (err) => reject(err),
      mfaSetup: () => resolve({ status: "MFA_SETUP_REQUIRED", user }),
      totpRequired: () => resolve({ status: "MFA_CODE_REQUIRED", user }),
      newPasswordRequired: () => reject(new Error("This account needs a new password. Use \"Forgot password?\" to set one.")),
      mfaRequired: () => reject(new Error(UNSUPPORTED_SIGN_IN)),
      selectMFAType: () => reject(new Error(UNSUPPORTED_SIGN_IN)),
    });
  });
}

/** Begins first-time TOTP enrollment; returns the base32 secret to render as a QR code. */
export function beginMfaSetup(user: CognitoUser): Promise<string> {
  return new Promise((resolve, reject) => {
    user.associateSoftwareToken({
      associateSecretCode: (secretCode) => resolve(secretCode),
      onFailure: (err) => reject(err),
    });
  });
}

// Every sign-in before setup is finished makes a new QR code, so an entry from an earlier try never works.
const WRONG_SETUP_CODE =
  `That code doesn't match this QR code. If your app has a ${SITE_NAME} entry from an earlier try, delete it, scan the QR code above, and enter the new code.`;

/** Confirms first-time TOTP enrollment with a code from the authenticator app. */
export function confirmMfaSetup(user: CognitoUser, totpCode: string): Promise<CognitoUserSession> {
  return new Promise((resolve, reject) => {
    user.verifySoftwareToken(totpCode, "Authenticator App", {
      onSuccess: (session) => resolve(session),
      onFailure: (err) => {
        const wrongCode = err.name === "EnableSoftwareTokenMFAException" || err.name === "CodeMismatchException";
        reject(wrongCode ? new Error(WRONG_SETUP_CODE) : err);
      },
    });
  });
}

/** Submits a TOTP code for an already-enrolled account during sign-in. */
export function submitMfaCode(user: CognitoUser, code: string): Promise<CognitoUserSession> {
  return new Promise((resolve, reject) => {
    user.sendMFACode(
      code,
      {
        onSuccess: (session) => resolve(session),
        onFailure: (err) => reject(err),
      },
      "SOFTWARE_TOKEN_MFA",
    );
  });
}

export function totpAuthUri(email: string, secret: string): string {
  return `otpauth://totp/${encodeURIComponent(SITE_NAME)}:${encodeURIComponent(email)}?secret=${secret}&issuer=${encodeURIComponent(SITE_NAME)}`;
}
