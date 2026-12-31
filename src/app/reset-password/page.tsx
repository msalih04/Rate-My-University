import { isCognitoConfigured } from "@/lib/session";
import { ResetPasswordFlow } from "./ResetPasswordFlow";

export const metadata = { title: "Reset Password | Rate My University" };

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 sm:px-6 py-16">
      <h1 className="font-serif text-3xl text-ink mb-2">Reset your password</h1>
      <p className="text-muted mb-8">We&apos;ll email you a code to set a new one.</p>
      <div className="rounded-2xl border border-border-c bg-card p-6">
        {isCognitoConfigured() ? (
          <ResetPasswordFlow />
        ) : (
          <p className="text-sm text-muted">Accounts aren&apos;t configured on this deployment yet.</p>
        )}
      </div>
    </div>
  );
}
