export function ProgressRing({
  percent,
  size = 96,
  strokeWidth = 8,
  color = "var(--color-brand)",
  trackColor = "var(--color-border-c)",
  label,
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(100, Math.max(0, percent)) / 100);
  const center = size / 2;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={center} cy={center} r={radius} fill="none" stroke={trackColor} strokeWidth={strokeWidth} />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-serif font-semibold text-ink" style={{ fontSize: size * 0.22 }}>
          {Math.round(percent)}%
        </span>
        {label ? (
          <span className="text-[9px] font-semibold uppercase tracking-wide text-muted">{label}</span>
        ) : null}
      </div>
    </div>
  );
}
