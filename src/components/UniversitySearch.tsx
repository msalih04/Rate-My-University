"use client";

import { useMemo, useState } from "react";
import { UniversityCard } from "@/components/UniversityCard";

export type UniversityListItem = {
  slug: string;
  name: string;
  city: string;
  setting: string;
  sizeCategory: string;
  description: string;
  overallRating: number | null;
  reviewCount: number;
  programCount: number;
};

export function UniversitySearch({ universities }: { universities: UniversityListItem[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return universities;
    return universities.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.setting.toLowerCase().includes(q),
    );
  }, [query, universities]);

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name or city..."
        className="w-full sm:w-80 rounded-lg border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm mb-6"
      />
      {filtered.length === 0 ? (
        <p className="text-sm text-black/50 dark:text-white/50">No universities match that search.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((u) => (
            <UniversityCard key={u.slug} {...u} />
          ))}
        </div>
      )}
    </div>
  );
}
