import { redirect } from "next/navigation";
import { getSessionUser, isCognitoConfigured } from "@/lib/session";
import { SignInFlow } from "./SignInFlow";

export const metadata = { title: "Sign In | Rate My University" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  // Only same-site paths, so a crafted link can't send people elsewhere after signing in.
  const next = typeof params?.next === "string" && /^\/universities\/[\w/-]+$/.test(params.next) ? params.next : "/";
  if (await getSessionUser()) redirect(next);

  const notice =
    params?.confirmed === "1"
      ? "Email verified, you can sign in now."
      : params?.reset === "1"
        ? "Password updated, you can sign in with it now."
        : null;

  return (
    <div className="mx-auto max-w-md px-4 sm:px-6 py-16">
      <h1 className="font-serif text-3xl text-ink mb-2">Sign in</h1>
      <p className="text-muted mb-8">Sign in to write reviews.</p>
      {notice ? <p className="mb-4 rounded-lg bg-teal-light px-4 py-2 text-sm text-teal-dark">{notice}</p> : null}
      <div className="rounded-2xl border border-border-c bg-card p-6">
        {isCognitoConfigured() ? (
          <SignInFlow next={next} />
        ) : (
          <p className="text-sm text-muted">
            Accounts aren&apos;t configured on this deployment yet. Reviews can still be posted without signing in for now.
          </p>
        )}
      </div>
    </div>
  );
}
