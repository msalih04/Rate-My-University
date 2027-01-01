export function DotStrength({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <span role="img" aria-label={`${value} out of ${max}`} className="inline-flex items-center gap-1">
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < value ? "bg-teal" : "bg-border-c"}`} />
      ))}
    </span>
  );
}
