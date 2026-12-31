"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function isDarkNow() {
  return document.documentElement.getAttribute("data-theme") === "dark";
}

export function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribe, isDarkNow, () => false);

  function toggle() {
    const next = !isDark;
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
      className="relative inline-flex h-7 shrink-0 max-[359px]:hidden items-center rounded-full bg-ink/10 border border-border-c px-1 transition-colors"
      style={{ width: "3.25rem" }}
    >
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[10px] text-[var(--background)] shadow-sm transition-transform ${
          isDark ? "translate-x-6" : "translate-x-0"
        }`}
      >
        {isDark ? "☾" : "☀"}
      </span>
    </button>
  );
}
