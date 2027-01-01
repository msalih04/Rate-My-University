export function StarRating({ value, size = "text-base" }: { value: number; size?: string }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span role="img" className={`inline-flex items-center gap-0.5 ${size}`} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const fillPct = Math.max(0, Math.min(1, rounded - (n - 1))) * 100;
        return (
          <span key={n} className="relative inline-block leading-none text-muted/40">
            ★
            <span className="absolute inset-0 overflow-hidden text-accent" style={{ width: `${fillPct}%` }}>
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
  label,
}: {
  value: number;
  onChange: (next: number) => void;
  size?: string;
  label: string;
}) {
  return (
    <span role="group" aria-label={label} className={`inline-flex items-center ${size}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`Rate ${n} out of 5`}
          aria-pressed={n === value}
          className={`p-1.5 leading-none transition-colors ${n <= value ? "text-accent" : "text-muted/40 hover:text-accent/40"}`}
        >
          ★
        </button>
      ))}
    </span>
  );
}
