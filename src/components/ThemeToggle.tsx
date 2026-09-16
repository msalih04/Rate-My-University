"use client";

import { useState } from "react";

function readInitialTheme() {
  if (typeof document === "undefined") return false;
  return document.documentElement.getAttribute("data-theme") === "dark";
}

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(readInitialTheme);

  function toggle() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
    try {
      localStorage.setItem("rmu-theme", next ? "dark" : "light");
    } catch {
      // ignore storage failures (private browsing, etc.)
    }
  }

  return (
    <button
      onClick={toggle}
      aria-label="Toggle dark mode"
      aria-pressed={isDark}
      suppressHydrationWarning
      className="relative inline-flex h-7 shrink-0 items-center rounded-full bg-navy/10 border border-border-c px-1 transition-colors"
      style={{ width: "3.25rem" }}
    >
      <span
        suppressHydrationWarning
        className={`flex h-5 w-5 items-center justify-center rounded-full bg-navy text-[10px] text-[var(--background)] shadow-sm transition-transform ${
          isDark ? "translate-x-6" : "translate-x-0"
        }`}
      >
        {isDark ? "☾" : "☀"}
      </span>
    </button>
  );
}
