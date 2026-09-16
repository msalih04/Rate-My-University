"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AccountMenu } from "@/components/AccountMenu";

export function Nav() {
  const pathname = usePathname();
  const universitiesActive = pathname?.startsWith("/universities") ?? false;

  return (
    <header className="sticky top-0 z-20 border-b border-border-c bg-[var(--background)]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo />
          <span className="font-serif text-lg text-ink">
            Rate My <em className="text-brand italic">University</em>
          </span>
        </Link>
        <nav className="flex items-center gap-2 text-sm font-medium">
          <Link
            href="/universities"
            className={`rounded-full px-4 py-2 transition-colors ${
              universitiesActive ? "bg-teal-light text-teal-dark" : "text-ink hover:bg-navy/5"
            }`}
          >
            Universities
          </Link>
          <Link
            href="/recommend"
            className="rounded-full bg-ink px-4 py-2 text-[var(--background)] transition-opacity hover:opacity-90"
          >
            AI Recommender
          </Link>
          <ThemeToggle />
          <AccountMenu />
        </nav>
      </div>
    </header>
  );
}
