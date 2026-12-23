import type { ReactNode } from "react";

const TONE_STYLE = {
  info: "bg-surface text-brand-strong",
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-surface text-muted",
} as const;

/** Kratka oznaka, npr. stanje računa ili naziv paketa. */
export function Tag({ tone, children }: { tone: keyof typeof TONE_STYLE; children: ReactNode }) {
  return (
    <span className={`inline-block rounded-field px-2 py-0.5 text-hint font-semibold wrap-anywhere ${TONE_STYLE[tone]}`}>
      {children}
    </span>
  );
}
