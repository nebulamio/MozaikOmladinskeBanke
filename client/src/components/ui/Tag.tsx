import type { ReactNode } from "react";

const TONE_STYLE = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-soft text-muted",
} as const;

interface TagProps {
  tone: keyof typeof TONE_STYLE;
  /** Tačka ispred teksta označava stanje, npr. stanje računa. */
  hasDot?: boolean;
  children: ReactNode;
}

/** Kratka oznaka, npr. stanje računa ili naziv paketa. */
export function Tag({ tone, hasDot = false, children }: TagProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-0.5 text-hint font-semibold ${TONE_STYLE[tone]} ${hasDot ? "whitespace-nowrap" : "wrap-break-word"}`}
    >
      {hasDot && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
