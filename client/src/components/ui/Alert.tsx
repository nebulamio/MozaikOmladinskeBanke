import { useEffect, useRef, type ReactNode } from "react";
import { useAnnounce } from "./Announcer";

const TONE_STYLE = {
  error: "bg-danger-soft text-danger",
  success: "bg-success-soft text-success",
  info: "bg-surface text-brand-strong",
} as const;

type Tone = keyof typeof TONE_STYLE;

function Message({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <p className={`mb-4 rounded-field px-3 py-2.5 font-medium ${TONE_STYLE[tone]}`}>{children}</p>;
}

/** Poruka koja se pojavi poslije radnje. Omotač s ulogom je uvijek u DOM-u, da je čitač ekrana pročita. */
export function Alert({ tone, children }: { tone: Tone; children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);

  // Greška iznad duge forme inače ostane van ekrana. Kad je fokus na neispravnom polju, prednost ima polje.
  useEffect(() => {
    if (!children || tone !== "error" || document.activeElement?.matches("[aria-invalid=true]")) return;
    container.current?.scrollIntoView({ block: "nearest" });
  }, [children, tone]);

  return (
    <div ref={container} role={tone === "error" ? "alert" : "status"}>{children && <Message tone={tone}>{children}</Message>}</div>
  );
}

/** Poruka koja stoji na ekranu od otvaranja. */
export function PageNotice({ tone, children }: { tone: Tone; children: string }) {
  useAnnounce(children);
  return <Message tone={tone}>{children}</Message>;
}
