import type { ReactNode } from "react";

const TONE_STYLE = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-soft text-muted",
} as const;

interface TagProps {
  tone: keyof typeof TONE_STYLE;
  /** Kockica ispred teksta označava stanje, npr. stanje računa. */
  hasDot?: boolean;
  children: ReactNode;
}

/** Kratka oznaka, npr. stanje računa ili naziv paketa. */
export function Tag({ tone, hasDot = false, children }: TagProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-chip px-2.5 py-0.5 text-hint font-semibold ${TONE_STYLE[tone]} ${hasDot ? "whitespace-nowrap" : "wrap-break-word"}`}
    >
      {hasDot && <span aria-hidden="true" className="size-2 rounded-xs bg-current" />}
      {children}
    </span>
  );
}
