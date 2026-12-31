// AWS Cognito "Pre sign-up" Lambda trigger.
//
// Restricts sign-ups to an allowlist of email domains (e.g. university
// domains), so review accounts can only be created with a school email.
//
// Configure the allowlist via the Lambda's ALLOWED_EMAIL_DOMAINS
// environment variable, comma-separated, e.g.:
//   ALLOWED_EMAIL_DOMAINS=uwaterloo.ca,mail.utoronto.ca,mcmaster.ca,uoguelph.ca,torontomu.ca,queensu.ca,mylaurier.ca
//
// If ALLOWED_EMAIL_DOMAINS is unset or empty, every domain is allowed
// (no restriction), a safe default so this can be deployed and enabled
// later without breaking existing sign-ups.
//
// Deployment: create this as a Node.js Lambda function in the AWS Console
// (or via the AWS CLI), then attach it to your User Pool under
// "User pool properties" -> "Lambda triggers" -> "Pre sign-up".

exports.handler = async (event) => {
  const allowlist = (process.env.ALLOWED_EMAIL_DOMAINS ?? "")
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);

  if (allowlist.length === 0) {
    return event; // no restriction configured
  }

  const email = (event.request.userAttributes.email ?? "").toLowerCase();
  const domain = email.split("@").pop();

  const allowed = domain && allowlist.some((d) => domain === d || domain.endsWith(`.${d}`));
  if (!allowed) {
    throw new Error(`Sign-up is restricted to these email domains: ${allowlist.join(", ")}`);
  }

  return event;
};
