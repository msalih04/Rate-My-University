export function Logo({
  className = "h-8 w-8",
  tone = "brand",
  rounded = "rounded-lg",
}: {
  className?: string;
  tone?: "brand" | "navy";
  rounded?: string;
}) {
  return (
    <span className={`inline-flex items-center justify-center ${rounded} ${tone === "brand" ? "bg-accent" : "bg-navy"} ${className}`}>
      <svg viewBox="0 0 24 24" className="h-[55%] w-[55%]" fill="none">
        <circle cx="9" cy="12" r="6" stroke="white" strokeWidth="2" />
        <circle cx="15" cy="12" r="6" stroke="white" strokeWidth="2" />
      </svg>
    </span>
  );
}
