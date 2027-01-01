"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center sm:px-6">
      <h1 className="font-serif text-3xl text-ink">Something went wrong</h1>
      <p className="mt-3 text-muted">This page couldn&apos;t load. It&apos;s usually temporary, so please try again.</p>
      <button
        onClick={() => retry()}
        className="mt-6 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-on-brand transition-opacity hover:opacity-90"
      >
        Try again
      </button>
    </div>
  );
}
