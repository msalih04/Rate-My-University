import Link from "next/link";

export function Nav() {
  return (
    <header className="border-b border-black/10 dark:border-white/10 sticky top-0 z-20 bg-[var(--background)]/90 backdrop-blur">
      <div className="mx-auto max-w-6xl flex items-center justify-between px-4 sm:px-6 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white text-sm">
            RMU
          </span>
          <span>Rate My University</span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-4 text-sm font-medium">
          <Link href="/universities" className="px-3 py-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10">
            Universities
          </Link>
          <Link
            href="/recommend"
            className="px-3 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-500 transition-colors"
          >
            AI Recommender
          </Link>
        </nav>
      </div>
    </header>
  );
}
