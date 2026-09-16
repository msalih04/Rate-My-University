export function StarRating({ value, size = "text-base" }: { value: number; size?: string }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className={`inline-flex items-center gap-0.5 ${size}`} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const fillPct = Math.max(0, Math.min(1, rounded - (n - 1))) * 100;
        return (
          <span key={n} className="relative inline-block leading-none text-black/15 dark:text-white/15">
            ★
            <span
              className="absolute inset-0 overflow-hidden text-amber-400"
              style={{ width: `${fillPct}%` }}
            >
              ★
            </span>
          </span>
        );
      })}
    </span>
  );
}
