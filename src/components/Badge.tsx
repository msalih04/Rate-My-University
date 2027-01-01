import type { ReactNode } from "react";

const VARIANTS = {
  teal: "bg-teal-light text-teal-dark",
  brand: "bg-brand text-on-brand",
  "brand-soft": "bg-brand-light text-brand-dark",
  dark: "bg-white/10 text-white",
  outline: "border border-border-c text-ink",
} as const;

export function Badge({
  children,
  variant = "outline",
  className = "",
}: {
  children: ReactNode;
  variant?: keyof typeof VARIANTS;
  className?: string;
}) {
  return (
    <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${VARIANTS[variant]} ${className}`}>
      {children}
    </span>
  );
}
