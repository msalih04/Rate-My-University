import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserAttribute,
  CognitoUserSession,
} from "amazon-cognito-identity-js";

export function isCognitoConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID && process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID);
}

function getPool(): CognitoUserPool {
  const UserPoolId = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID;
  const ClientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
  if (!UserPoolId || !ClientId) {
    throw new Error("Accounts aren't configured on this deployment yet.");
  }
  return new CognitoUserPool({ UserPoolId, ClientId });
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
    const user = new CognitoUser({ Username: email, Pool: getPool() });
    user.confirmRegistration(code, true, (err) => (err ? reject(err) : resolve()));
  });
}

export function resendConfirmationCode(email: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const user = new CognitoUser({ Username: email, Pool: getPool() });
    user.resendConfirmationCode((err) => (err ? reject(err) : resolve()));
  });
}

/** Emails a reset code. Resolves the same way for unknown emails, so it can't be used to check who has an account. */
export function requestPasswordReset(email: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const user = new CognitoUser({ Username: email, Pool: getPool() });
    user.forgotPassword({
      onSuccess: () => resolve(),
      onFailure: (err) => (err.name === "UserNotFoundException" ? resolve() : reject(err)),
    });
  });
}

export function confirmPasswordReset(email: string, code: string, newPassword: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const user = new CognitoUser({ Username: email, Pool: getPool() });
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

export function signIn(email: string, password: string): Promise<SignInResult> {
  return new Promise((resolve, reject) => {
    const user = new CognitoUser({ Username: email, Pool: getPool() });
    const authDetails = new AuthenticationDetails({ Username: email, Password: password });
    user.authenticateUser(authDetails, {
      onSuccess: (session) => resolve({ status: "SUCCESS", session }),
      onFailure: (err) => reject(err),
      mfaSetup: () => resolve({ status: "MFA_SETUP_REQUIRED", user }),
      totpRequired: () => resolve({ status: "MFA_CODE_REQUIRED", user }),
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

/** Confirms first-time TOTP enrollment with a code from the authenticator app. */
export function confirmMfaSetup(user: CognitoUser, totpCode: string): Promise<CognitoUserSession> {
  return new Promise((resolve, reject) => {
    user.verifySoftwareToken(totpCode, "Authenticator App", {
      onSuccess: (session) => resolve(session),
      onFailure: (err) => reject(err),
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

export function signOutLocal(): void {
  if (!isCognitoConfigured()) return;
  getPool().getCurrentUser()?.signOut();
}

export function totpAuthUri(email: string, secret: string): string {
  const issuer = "Rate My University";
  return `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(email)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}`;
}
