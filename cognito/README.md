# Cognito setup

This app uses Amazon Cognito for accounts + MFA (required to write a review).
It's opt-in per deployment: without it configured, review submission stays
open and anonymous, same as before.

## 1. Create a User Pool

AWS Console → Cognito → **Create user pool**

- **Sign-in identifiers**: Email
- **MFA enforcement**: Required
- **MFA methods**: Authenticator apps (TOTP). SMS also works, but costs money per message and isn't needed here
- **Self-service sign-up**: Enabled
- **Cognito-assisted verification**: Send email verification code
- **App client**: Create a **public client** (no client secret, because this app calls Cognito directly from the browser)

Then, under **Authentication methods** → **Password policy**, prevent the use of previous passwords (up
to 24). Cognito does this check itself, because the app never stores passwords. It needs the Essentials
or Plus feature plan. The reset page refuses the current password even without this setting.

Note down:

- **User Pool ID** (e.g. `us-east-1_AbCdEfGhI`)
- **App client ID**

## 2. Configure the app

In `.env`:

```env
NEXT_PUBLIC_COGNITO_USER_POOL_ID=us-east-1_AbCdEfGhI
NEXT_PUBLIC_COGNITO_CLIENT_ID=your-app-client-id
```

Both values are safe to expose to the browser: they're identifiers, not secrets. Restart the dev server after adding them.

## 3. (Optional) Restrict sign-ups to university email domains

This is the piece that actually stops random people from making accounts.
Without it, any email address can sign up (still requires MFA, but not
tied to a specific school).

1. Create a Node.js Lambda function in AWS using the code in
   [`presignup-domain-check.js`](./presignup-domain-check.js).
2. Set its `ALLOWED_EMAIL_DOMAINS` environment variable to a comma-separated
   list, e.g.:
   ```
   uwaterloo.ca,mail.utoronto.ca,mcmaster.ca,uoguelph.ca,torontomu.ca,queensu.ca,mylaurier.ca
   ```
3. In your User Pool: **User pool properties** → **Lambda triggers** →
   **Pre sign-up** → select this Lambda.

Leaving this unconfigured (or deploying it with `ALLOWED_EMAIL_DOMAINS` unset)
allows any email domain, which is useful for testing before you're ready to enforce
the restriction.

## If someone loses their phone

With the backup key they saved during setup, they can add the account to an authenticator app on another
device themselves. Without it, reset their two-factor from AWS CloudShell, after making sure the request
really comes from them:

```bash
aws cognito-idp admin-delete-software-token --user-pool-id us-east-1_AbCdEfGhI --username their@email.com
```

Their next sign-in shows a new QR code. Their password and reviews don't change. The command was added in
August 2026, so it needs a recent AWS CLI.

## What this doesn't need

- No AWS IAM access keys/secrets in the app itself: sign-up, sign-in, and
  MFA all go through Cognito's public, unauthenticated user-pool API using
  just the User Pool ID and App Client ID above.
- No server-side AWS credentials for refreshing a session either: the
  refresh-token exchange also uses Cognito's public API.
