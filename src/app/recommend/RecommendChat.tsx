"use client";

import { useState } from "react";
import Link from "next/link";
import { PROGRAM_CATEGORIES, PROGRAM_CATEGORY_LABELS, SETTINGS, SIZE_CATEGORIES } from "@/lib/categories";

type Option = { label: string; value: string };

type Step = {
  id: keyof Preferences;
  question: string;
  options: Option[];
};

type Preferences = {
  category: string;
  setting: string;
  size: string;
  coopImportance: string;
  researchImportance: string;
  socialLifeImportance: string;
  affordabilityImportance: string;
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
    question: "What field are you most interested in studying?",
    options: [
      ...PROGRAM_CATEGORIES.map((c) => ({ label: PROGRAM_CATEGORY_LABELS[c], value: c })),
      { label: "Not sure yet", value: "NO_PREFERENCE" },
    ],
  },
  {
    id: "setting",
    question: "What kind of campus setting do you want?",
    options: [...SETTINGS.map((s) => ({ label: s, value: s })), { label: "No preference", value: "NO_PREFERENCE" }],
  },
  {
    id: "size",
    question: "What size of school feels right for you?",
    options: [
      ...SIZE_CATEGORIES.map((s) => ({ label: `${s} school`, value: s })),
      { label: "No preference", value: "NO_PREFERENCE" },
    ],
  },
  {
    id: "coopImportance",
    question: "How important is co-op / work experience during your degree?",
    options: IMPORTANCE_OPTIONS,
  },
  {
    id: "researchImportance",
    question: "How important are undergraduate research opportunities?",
    options: IMPORTANCE_OPTIONS,
  },
  {
    id: "socialLifeImportance",
    question: "How important is campus life and school spirit?",
    options: IMPORTANCE_OPTIONS,
  },
  {
    id: "affordabilityImportance",
    question: "How important is affordability / tuition cost?",
    options: IMPORTANCE_OPTIONS,
  },
];

type ChatMessage = { role: "assistant" | "user"; text: string };

type MatchResponse = {
  summary: string;
  matches: {
    score: number;
    reasons: string[];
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
  }[];
};

export function RecommendChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: "assistant", text: STEPS[0].question }]);
  const [stepIndex, setStepIndex] = useState(0);
  const [prefs, setPrefs] = useState<Partial<Preferences>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MatchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const currentStep = stepIndex < STEPS.length ? STEPS[stepIndex] : null;

  async function handleAnswer(option: Option) {
    if (!currentStep) return;
    const nextPrefs = { ...prefs, [currentStep.id]: option.value };
    setPrefs(nextPrefs);

    const nextIndex = stepIndex + 1;
    const userMsg: ChatMessage = { role: "user", text: option.label };

    if (nextIndex < STEPS.length) {
      setMessages((m) => [...m, userMsg, { role: "assistant", text: STEPS[nextIndex].question }]);
      setStepIndex(nextIndex);
      return;
    }

    setMessages((m) => [...m, userMsg, { role: "assistant", text: "Great — finding your best-fit universities..." }]);
    setStepIndex(nextIndex);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: nextPrefs.category,
          setting: nextPrefs.setting,
          size: nextPrefs.size,
          coopImportance: Number(nextPrefs.coopImportance),
          researchImportance: Number(nextPrefs.researchImportance),
          socialLifeImportance: Number(nextPrefs.socialLifeImportance),
          affordabilityImportance: Number(nextPrefs.affordabilityImportance),
        }),
      });
      if (!res.ok) throw new Error("Failed to get recommendations.");
      const data: MatchResponse = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function handleRestart() {
    setMessages([{ role: "assistant", text: STEPS[0].question }]);
    setStepIndex(0);
    setPrefs({});
    setResult(null);
    setError(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                m.role === "user"
                  ? "bg-indigo-600 text-white rounded-br-sm"
                  : "bg-black/5 dark:bg-white/10 rounded-bl-sm"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading ? (
          <div className="flex justify-start">
            <div className="max-w-[80%] rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm bg-black/5 dark:bg-white/10 animate-pulse">
              Thinking...
            </div>
          </div>
        ) : null}
      </div>

      {currentStep && !result ? (
        <div className="flex flex-wrap gap-2">
          {currentStep.options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleAnswer(opt)}
              className="rounded-full border border-indigo-300 dark:border-indigo-500/40 text-indigo-700 dark:text-indigo-300 px-4 py-2 text-sm font-medium hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : null}

      {error ? <p className="text-sm text-red-500">{error}</p> : null}

      {result ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-indigo-50 dark:bg-indigo-500/10 p-4 text-sm text-indigo-900 dark:text-indigo-200">
            {result.summary}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {result.matches.map((m, i) => (
              <Link
                key={m.university.slug}
                href={`/universities/${m.university.slug}`}
                className="rounded-2xl border border-black/10 dark:border-white/10 p-5 hover:border-indigo-400 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-indigo-600">#{i + 1} match</span>
                  <span className="text-xs font-bold rounded-full bg-indigo-600 text-white px-2 py-1">
                    {m.score}% fit
                  </span>
                </div>
                <h3 className="font-semibold text-lg mt-2">{m.university.name}</h3>
                <p className="text-sm text-black/60 dark:text-white/60">
                  {m.university.city} · {m.university.setting} · {m.university.sizeCategory} school
                </p>
                {m.matchedProgram ? (
                  <p className="mt-2 text-sm font-medium text-indigo-600">Best fit: {m.matchedProgram.name}</p>
                ) : null}
                <ul className="mt-3 space-y-1 text-xs text-black/70 dark:text-white/70 list-disc list-inside">
                  {m.reasons.slice(0, 3).map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </Link>
            ))}
          </div>
          <button
            onClick={handleRestart}
            className="rounded-lg border border-black/15 dark:border-white/20 px-4 py-2 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            Start over
          </button>
        </div>
      ) : null}
    </div>
  );
}
