export function StarRating({ value, size = "text-base" }: { value: number; size?: string }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className={`inline-flex items-center gap-0.5 ${size}`} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const fillPct = Math.max(0, Math.min(1, rounded - (n - 1))) * 100;
        return (
          <span key={n} className="relative inline-block leading-none text-muted/40">
            ★
            <span className="absolute inset-0 overflow-hidden text-brand" style={{ width: `${fillPct}%` }}>
              ★
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function StarRatingInput({
  value,
  onChange,
  size = "text-xl",
}: {
  value: number;
  onChange: (next: number) => void;
  size?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-1 ${size}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`Rate ${n} out of 5`}
          aria-pressed={n === value}
          className={`leading-none transition-colors ${n <= value ? "text-brand" : "text-muted/40 hover:text-brand/40"}`}
        >
          ★
        </button>
      ))}
    </span>
  );
}
