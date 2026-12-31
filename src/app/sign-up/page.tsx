import { redirect } from "next/navigation";
import { getSessionUser, isCognitoConfigured } from "@/lib/session";
import { SignUpFlow } from "./SignUpFlow";

export const metadata = { title: "Sign Up | Rate My University" };

export default async function SignUpPage() {
  if (await getSessionUser()) redirect("/");

  return (
    <div className="mx-auto max-w-md px-4 sm:px-6 py-16">
      <h1 className="font-serif text-3xl text-ink mb-2">Create your account</h1>
      <p className="text-muted mb-8">
        A verified account (with two-factor authentication) is required to write reviews. This keeps ratings honest.
      </p>
      <div className="rounded-2xl border border-border-c bg-card p-6">
        {isCognitoConfigured() ? (
          <SignUpFlow />
        ) : (
          <p className="text-sm text-muted">
            Accounts aren&apos;t configured on this deployment yet. Reviews can still be posted without signing in for now.
          </p>
        )}
      </div>
    </div>
  );
}
