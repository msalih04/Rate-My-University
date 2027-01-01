"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { UniversityListRow } from "@/components/UniversityListRow";
import { SETTINGS } from "@/lib/categories";

export type UniversityListItem = {
  slug: string;
  name: string;
  shortName: string;
  city: string;
  setting: string;
  sizeCategory: string;
  studentPopulation: number;
  description: string;
  overallRating: number | null;
  reviewCount: number;
  avgTuitionCAD: number;
  coopStrength: number;
  programNames: string[];
};

const SETTING_FILTERS = ["All settings", ...SETTINGS] as const;

/** So "queens" finds "Queen's" and "arts and science" finds "Arts & Science". */
function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/['\u2018\u2019]/g, "")
    .replace(/&/g, " and ")
    .replace(/\s+/g, " ")
    .trim();
}

export function UniversitySearch({ universities }: { universities: UniversityListItem[] }) {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [settingFilter, setSettingFilter] = useState(
    SETTING_FILTERS.find((s) => s === params.get("setting")) ?? "All settings",
  );

  // Kept in the address, so coming back from a school restores the same list.
  function search(nextQuery: string, nextSetting: typeof settingFilter) {
    setQuery(nextQuery);
    setSettingFilter(nextSetting);
    const next = new URLSearchParams();
    if (nextQuery) next.set("q", nextQuery);
    if (nextSetting !== "All settings") next.set("setting", nextSetting);
    window.history.replaceState(null, "", next.size ? `?${next}` : window.location.pathname);
  }

  const filtered = useMemo(() => {
    const q = normalize(query);
    return universities
      .filter((u) => settingFilter === "All settings" || u.setting === settingFilter)
      .map((u) => ({
        ...u,
        matchedPrograms: q ? u.programNames.filter((name) => normalize(name).includes(q)) : [],
      }))
      .filter(
        (u) =>
          !q ||
          u.matchedPrograms.length > 0 ||
          [u.name, u.shortName, u.slug, u.city, u.setting].some((field) => normalize(field).includes(q)),
      );
  }, [query, settingFilter, universities]);

  return (
    <div>
      <div className="relative mb-4">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">🔍</span>
        <input
          aria-label="Search universities"
          // Picks up anything typed before the page finished loading.
          ref={(input) => {
            if (input?.value && !query) search(input.value, settingFilter);
          }}
          value={query}
          onChange={(e) => search(e.target.value, settingFilter)}
          placeholder="Search by name, city, or program..."
          className="w-full rounded-xl border border-border-c bg-card py-3 pl-11 pr-4 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
        />
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {SETTING_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => search(query, s)}
            aria-pressed={settingFilter === s}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              settingFilter === s
                ? "border-brand bg-brand text-on-brand"
                : "border-border-c bg-card text-ink hover:border-brand/40"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted">No universities match that search.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((u) => (
            <UniversityListRow key={u.slug} {...u} />
          ))}
        </div>
      )}
    </div>
  );
}
