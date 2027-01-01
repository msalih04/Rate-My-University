"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ProgressRing } from "@/components/ProgressRing";
import { NEUTRAL_PREFERENCES } from "@/lib/preferences";
import type { Preferences } from "@/lib/recommend";
import { PROGRAM_CATEGORIES, PROGRAM_CATEGORY_LABELS, SETTINGS, SIZE_CATEGORIES } from "@/lib/categories";

type Option = { label: string; value: string };

type Step = {
  id: Exclude<keyof Preferences, "program">;
  sidebarLabel: string;
  question: string;
  options: Option[];
};

const IMPORTANCE_OPTIONS: Option[] = [
  { label: "Not important", value: "1" },
  { label: "Slightly", value: "2" },
  { label: "Moderately", value: "3" },
  { label: "Very", value: "4" },
  { label: "Extremely", value: "5" },
];

const STEPS: Step[] = [
  {
    id: "category",
    sidebarLabel: "Field of study",
    question: "What field are you most interested in studying?",
    options: [
      ...PROGRAM_CATEGORIES.map((c) => ({ label: PROGRAM_CATEGORY_LABELS[c], value: c })),
      { label: "Not sure yet", value: "NO_PREFERENCE" },
    ],
  },
  {
    id: "setting",
    sidebarLabel: "Campus setting",
    question: "What kind of campus setting do you want?",
    options: [...SETTINGS.map((s) => ({ label: s, value: s })), { label: "No preference", value: "NO_PREFERENCE" }],
  },
  {
    id: "size",
    sidebarLabel: "School size",
    question: "What size of school feels right for you?",
    options: [
      ...SIZE_CATEGORIES.map((s) => ({ label: `${s} school`, value: s })),
      { label: "No preference", value: "NO_PREFERENCE" },
    ],
  },
  {
    id: "coopImportance",
    sidebarLabel: "Co-op importance",
    question: "How important is co-op / work experience during your degree?",
    options: IMPORTANCE_OPTIONS,
  },
  {
    id: "researchImportance",
    sidebarLabel: "Research importance",
    question: "How important are undergraduate research opportunities?",
    options: IMPORTANCE_OPTIONS,
  },
  {
    id: "socialLifeImportance",
    sidebarLabel: "Social life importance",
    question: "How important is campus life and school spirit?",
    options: IMPORTANCE_OPTIONS,
  },
  {
    id: "affordabilityImportance",
    sidebarLabel: "Affordability importance",
    question: "How important is affordability / tuition cost?",
    options: IMPORTANCE_OPTIONS,
  },
];

// Odd and below the API's limit, so a trimmed history still starts with the student.
const MAX_CHAT_MESSAGES = 99;

type ChatMessage = { role: "assistant" | "user"; text: string };

type Match = {
  score: number;
  reasons: string[];
  caveat: string | null;
  matchedProgram: { id: string; slug: string; name: string } | null;
  university: {
    slug: string;
    name: string;
    shortName: string;
    city: string;
    setting: string;
    sizeCategory: string;
    avgTuitionCAD: number;
    overallRating: number | null;
  };
};

type MatchResponse = {
  summary: string;
  matches: Match[];
};

function describePreferences(prefs: Partial<Preferences>): string {
  const answers = STEPS.map((s) => {
    const label = s.options.find((o) => o.value === String(prefs[s.id]))?.label;
    return label && `${s.sidebarLabel}: ${label}`;
  });
  return [prefs.program && `Program: ${prefs.program}`, ...answers].filter(Boolean).join(" · ").toLowerCase();
}

/** Applies what a chat reply changed, leaving alone anything answered in the quiz while it was on its way. */
function applyChatChanges(latest: Partial<Preferences>, sent: Preferences, received: Preferences): Preferences {
  const keys = Object.keys(NEUTRAL_PREFERENCES) as (keyof Preferences)[];
  const changed = Object.fromEntries(keys.filter((k) => received[k] !== sent[k]).map((k) => [k, received[k]]));
  return { ...NEUTRAL_PREFERENCES, ...latest, ...changed };
}

type Saved = {
  messages: ChatMessage[];
  stepIndex: number;
  prefs: Partial<Preferences>;
  chatMessages: ChatMessage[];
  result: { matches: MatchResponse; prefs: Partial<Preferences> } | null;
};

const SAVED_KEY = "rmu-compass";
const FRESH: Saved = {
  messages: [{ role: "assistant", text: STEPS[0].question }],
  stepIndex: 0,
  prefs: {},
  chatMessages: [],
  result: null,
};

function loadSaved(): Saved {
  try {
    return { ...FRESH, ...JSON.parse(sessionStorage.getItem(SAVED_KEY) ?? "{}") };
  } catch {
    return FRESH;
  }
}

/** The server's own message when it sent one, otherwise something a student can act on. */
async function errorMessage(res: Response): Promise<string> {
  const body = await res.json().catch(() => null);
  return body?.error ?? "Something went wrong. Please try again.";
}

const OFFLINE = "Couldn't reach Compass. Check your connection and try again.";

function StepStatusIcon({ state }: { state: "done" | "current" | "pending" }) {
  if (state === "done") {
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal text-[10px] text-white">✓</span>
    );
  }
  if (state === "current") {
    return <span className="h-5 w-5 shrink-0 rounded-full bg-brand" />;
  }
  return <span className="h-5 w-5 shrink-0 rounded-full border-2 border-border-c" />;
}

function MatchCard({ match, rank }: { match: Match; rank: number }) {
  const isTop = rank === 1;
  return (
    <Link
      href={`/universities/${match.university.slug}`}
      className={`block rounded-2xl border bg-card p-6 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-navy/5 ${
        isTop ? "border-brand sm:col-span-2" : "border-border-c"
      }`}
    >
      <div className={`flex gap-5 ${isTop ? "flex-col sm:flex-row sm:items-center" : "flex-col"}`}>
        <ProgressRing percent={match.score} size={isTop ? 108 : 64} strokeWidth={isTop ? 9 : 6} label={isTop ? "Fit" : undefined} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-xs font-semibold ${isTop ? "text-brand" : "text-muted"}`}>#{rank} Match</span>
            <span className="text-xs text-muted">
              {match.university.city}, ON · {match.university.setting} · {match.university.sizeCategory} school
            </span>
          </div>
          <h3 className="mt-1 font-serif text-2xl text-ink">{match.university.name}</h3>
          {match.matchedProgram ? (
            <p className="mt-1 text-sm font-medium text-teal-dark">Best fit: {match.matchedProgram.name}</p>
          ) : null}
          <ul className="mt-3 space-y-1.5 text-sm text-ink/70">
            {match.caveat ? (
              <li className="flex items-start gap-2">
                <span className="mt-0.5 font-bold text-brand">!</span>
                <span>{match.caveat}</span>
              </li>
            ) : null}
            {match.reasons.slice(0, isTop ? 4 : 3).map((r, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 text-teal">✓</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Link>
  );
}

/** Answers survive opening a school and coming back. They're only readable in the browser, so they load after hydration. */
export function RecommendChat() {
  const inBrowser = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  return <Compass key={String(inBrowser)} initial={inBrowser ? loadSaved() : FRESH} />;
}

function Compass({ initial }: { initial: Saved }) {
  const [messages, setMessages] = useState(initial.messages);
  const [stepIndex, setStepIndex] = useState(initial.stepIndex);
  const [prefs, setPrefs] = useState(initial.prefs);
  const [chatMessages, setChatMessages] = useState(initial.chatMessages);
  const [result, setResult] = useState(initial.result);
  const [loading, setLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [freeText, setFreeText] = useState("");
  const resultsHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(SAVED_KEY, JSON.stringify({ messages, stepIndex, prefs, chatMessages, result }));
    } catch {
      // Storage can be full or blocked. Compass still works, it just won't remember.
    }
  }, [messages, stepIndex, prefs, chatMessages, result]);

  const currentStep = stepIndex < STEPS.length ? STEPS[stepIndex] : null;
  const hasFullPrefs = STEPS.every((s) => prefs[s.id] !== undefined);

  async function handleChatSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = freeText.trim();
    if (!text || chatLoading) return;
    setFreeText("");

    const nextMessages = [...chatMessages, { role: "user" as const, text }];
    setChatMessages(nextMessages);
    setChatLoading(true);
    setError(null);

    const undo = (message: string) => {
      setChatMessages(chatMessages);
      setFreeText(text);
      setError(message);
    };

    try {
      const sent = { ...NEUTRAL_PREFERENCES, ...prefs };
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.slice(-MAX_CHAT_MESSAGES), preferences: sent }),
      });
      if (!res.ok) return undo(await errorMessage(res));
      const data: { reply: string; understood: Preferences } = await res.json();
      setPrefs((latest) => applyChatChanges(latest, sent, data.understood));
      setChatMessages((m) => [...m, { role: "assistant", text: data.reply }]);
    } catch {
      undo(OFFLINE);
    } finally {
      setChatLoading(false);
    }
  }

  async function fetchMatches(answers: Partial<Preferences>) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });
      if (!res.ok) return setError(await errorMessage(res));
      setResult({ matches: await res.json(), prefs: answers });
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0 });
        resultsHeading.current?.focus({ preventScroll: true });
      });
    } catch {
      setError(OFFLINE);
    } finally {
      setLoading(false);
    }
  }

  async function handleAnswer(option: Option) {
    if (!currentStep) return;
    const value = currentStep.options === IMPORTANCE_OPTIONS ? Number(option.value) : option.value;
    const nextPrefs: Partial<Preferences> = {
      ...prefs,
      // A field chosen here replaces any specific program named in the chat.
      ...(currentStep.id === "category" ? { program: "" } : {}),
      [currentStep.id]: value,
    };
    setPrefs(nextPrefs);

    const nextIndex = stepIndex + 1;
    const userMsg: ChatMessage = { role: "user", text: option.label };
    setStepIndex(nextIndex);

    if (nextIndex < STEPS.length) {
      setMessages((m) => [...m, userMsg, { role: "assistant", text: STEPS[nextIndex].question }]);
      return;
    }

    setMessages((m) => [...m, userMsg, { role: "assistant", text: "Great, finding your best-fit universities..." }]);
    await fetchMatches(nextPrefs);
  }

  function handleRestart() {
    setMessages(FRESH.messages);
    setStepIndex(FRESH.stepIndex);
    setPrefs(FRESH.prefs);
    setChatMessages(FRESH.chatMessages);
    setResult(FRESH.result);
    setError(null);
    setFreeText("");
  }

  if (result) {
    return (
      <div>
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 ref={resultsHeading} tabIndex={-1} className="font-serif text-2xl text-ink focus:outline-none">
              Your best-fit Ontario schools
            </h2>
            <p className="mt-1 text-sm text-muted">Ranked from your answers: {describePreferences(result.prefs)}.</p>
          </div>
          <button
            onClick={handleRestart}
            className="rounded-full border border-border-c bg-card px-5 py-2 text-sm font-semibold text-ink hover:bg-card-muted transition-colors"
          >
            Start over
          </button>
        </div>

        <div className="mb-6 flex items-start gap-3 rounded-2xl bg-teal-light p-4 text-sm text-teal-dark">
          <span className="mt-0.5">✦</span>
          <p>{result.matches.summary}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {result.matches.matches.map((m, i) => (
            <MatchCard key={m.university.slug} match={m} rank={i + 1} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-[230px_1fr]">
      <aside className="hidden md:block h-fit rounded-2xl border border-border-c bg-card p-5">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-muted">
          Step {Math.min(stepIndex + 1, STEPS.length)} of {STEPS.length}
        </p>
        <ul className="space-y-3.5">
          {STEPS.map((s, i) => {
            const state = i < stepIndex ? "done" : i === stepIndex ? "current" : "pending";
            return (
              <li key={s.id} className="flex items-center gap-3 text-sm">
                <StepStatusIcon state={state} />
                <span className={state === "pending" ? "text-muted" : state === "current" ? "font-semibold text-ink" : "text-ink"}>
                  {s.sidebarLabel}
                </span>
              </li>
            );
          })}
        </ul>
      </aside>

      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl border border-border-c bg-card p-6">
          <label htmlFor="free-text" className="block text-sm font-medium text-ink">
            Prefer to just chat instead? Type it in your own words, you can keep going back and forth.
          </label>

          {chatMessages.length > 0 ? (
            <div role="log" aria-label="Chat with Compass" className="space-y-3">
              {chatMessages.map((m, i) =>
                m.role === "assistant" ? (
                  <div key={i} className="flex items-start gap-3">
                    <Logo tone="navy" rounded="rounded-full" className="h-8 w-8 shrink-0" />
                    <div className="max-w-[85%] [overflow-wrap:anywhere] rounded-2xl rounded-bl-sm bg-card-muted px-4 py-2.5 text-sm text-ink">{m.text}</div>
                  </div>
                ) : (
                  <div key={i} className="flex justify-end">
                    <div className="max-w-[85%] [overflow-wrap:anywhere] rounded-3xl bg-brand px-5 py-2.5 text-sm font-semibold text-white">{m.text}</div>
                  </div>
                ),
              )}
              {chatLoading ? (
                <div className="flex items-start gap-3">
                  <Logo tone="navy" rounded="rounded-full" className="h-8 w-8 shrink-0" />
                  <div className="max-w-[85%] animate-pulse rounded-2xl rounded-bl-sm bg-card-muted px-4 py-2.5 text-sm text-muted">
                    Thinking...
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <form onSubmit={handleChatSubmit} className="flex flex-col sm:flex-row gap-2">
            <input
              id="free-text"
              value={freeText}
              onChange={(e) => setFreeText(e.target.value)}
              placeholder="e.g. I want to study computer science somewhere affordable in a big city, with strong co-op..."
              readOnly={chatLoading}
              maxLength={2000}
              className="flex-1 rounded-lg border border-border-c bg-[var(--background)] px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none read-only:opacity-60"
            />
            <button
              type="submit"
              disabled={!freeText.trim() || chatLoading}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              Send
            </button>
          </form>

          {chatMessages.length > 0 ? (
            <div className="flex justify-end">
              <button
                onClick={() => fetchMatches(prefs)}
                disabled={loading || chatLoading || !hasFullPrefs}
                className="rounded-full border-2 border-brand px-5 py-2 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white disabled:opacity-40"
              >
                Show my matches
              </button>
            </div>
          ) : null}
        </div>

        <p className="text-center text-xs uppercase tracking-wide text-muted">or answer step by step below</p>

        <div className="space-y-4 rounded-2xl border border-border-c bg-card p-6">
          {messages.map((m, i) =>
            m.role === "assistant" ? (
              <div key={i} className="flex items-start gap-3">
                <Logo tone="navy" rounded="rounded-full" className="h-8 w-8 shrink-0" />
                <div className="max-w-[85%] [overflow-wrap:anywhere] rounded-2xl rounded-bl-sm bg-card-muted px-4 py-2.5 text-sm text-ink">{m.text}</div>
              </div>
            ) : (
              <div key={i} className="flex justify-end">
                <div className="max-w-[85%] [overflow-wrap:anywhere] rounded-3xl bg-brand px-5 py-2.5 text-sm font-semibold text-white">{m.text}</div>
              </div>
            ),
          )}
          {loading ? (
            <div className="flex items-start gap-3">
              <Logo tone="navy" rounded="rounded-full" className="h-8 w-8 shrink-0" />
              <div className="max-w-[85%] animate-pulse rounded-2xl rounded-bl-sm bg-card-muted px-4 py-2.5 text-sm text-muted">
                Thinking...
              </div>
            </div>
          ) : null}
        </div>

        {currentStep ? (
          <div>
            <p className="mb-3 text-sm font-medium text-ink">{currentStep.question}</p>
            <div className="flex flex-wrap gap-2">
              {currentStep.options.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => handleAnswer(opt)}
                  className="rounded-full border-2 border-brand px-4 py-2 text-sm font-medium text-brand transition-colors hover:bg-brand hover:text-white"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        ) : null}

        {error && !currentStep && !loading ? (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => fetchMatches(prefs)}
              className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Try again
            </button>
            <button
              onClick={handleRestart}
              className="rounded-full border border-border-c bg-card px-5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-card-muted"
            >
              Start over
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
