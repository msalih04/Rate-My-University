import Link from "next/link";

export const metadata = { title: "Page Not Found" };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center sm:px-6">
      <h1 className="font-serif text-3xl text-ink">Page not found</h1>
      <p className="mt-3 text-muted">That link doesn&apos;t match a school or page here.</p>
      <Link
        href="/universities"
        className="mt-6 inline-block rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-on-brand transition-opacity hover:opacity-90"
      >
        Browse all schools
      </Link>
    </div>
  );
}
