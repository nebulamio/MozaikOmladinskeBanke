import { useEffect, useRef, type ReactNode } from "react";

interface QuizStageProps {
  label: string;
  /** Dugme koje je dovelo do ovog koraka je nestalo, pa fokus ide na sam korak. */
  takesFocus: boolean;
  children: ReactNode;
}

/** Jedan korak popunjavanja; čitač ekrana pri prelasku pročita njegov naziv. */
export function QuizStage({ label, takesFocus, children }: QuizStageProps) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!takesFocus) return;
    container.current?.focus({ preventScroll: true });
    container.current?.scrollIntoView({ block: "nearest" });
  }, [takesFocus]);
  return (
    <div ref={container} role="group" aria-label={label} tabIndex={-1} className="grid scroll-mt-24 gap-5 outline-none">
      {children}
    </div>
  );
}
