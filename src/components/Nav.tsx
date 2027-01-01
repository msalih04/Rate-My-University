"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE_NAME } from "@/lib/site";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AccountMenu } from "@/components/AccountMenu";

export function Nav() {
  const pathname = usePathname();
  const universitiesActive = pathname?.startsWith("/universities") ?? false;

  return (
    <header className="sticky top-0 z-20 border-b border-border-c bg-[var(--background)]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:px-6">
        <Link href="/" aria-label={`${SITE_NAME} home`} className="flex shrink-0 items-center gap-2.5">
          <Logo />
          <span className="hidden font-serif text-base text-ink min-[480px]:inline sm:text-lg">
            Uof<em className="text-brand italic">Search</em>
          </span>
        </Link>
        <nav className="flex items-center gap-1 whitespace-nowrap text-xs font-medium sm:gap-2 sm:text-sm">
          <Link
            href="/universities"
            className={`rounded-full px-2 py-2 transition-colors sm:px-4 ${
              universitiesActive ? "bg-teal-light text-teal-dark" : "text-ink hover:bg-navy/5"
            }`}
          >
            Universities
          </Link>
          <Link
            href="/recommend"
            className="rounded-full bg-ink px-2.5 py-2 text-[var(--background)] transition-opacity hover:opacity-90 sm:px-4"
          >
            Compass
          </Link>
          <ThemeToggle />
          <AccountMenu />
        </nav>
      </div>
    </header>
  );
}
