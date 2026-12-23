import type { ReactNode } from "react";

const TONE_STYLE = {
  error: "bg-danger-soft text-danger",
  success: "bg-success-soft text-success",
  info: "bg-surface text-brand-strong",
} as const;

interface AlertProps {
  tone: keyof typeof TONE_STYLE;
  children: ReactNode;
}

/** Omotač s ulogom je uvijek u DOM-u, da čitač ekrana pročita poruku kad se pojavi. */
export function Alert({ tone, children }: AlertProps) {
  return (
    <div role={tone === "error" ? "alert" : "status"}>
      {children && <p className={`mb-4 rounded-field px-3 py-2.5 font-medium ${TONE_STYLE[tone]}`}>{children}</p>}
    </div>
  );
}
