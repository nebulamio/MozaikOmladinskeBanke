import { useId, type ReactNode } from "react";
import { SectionTitle } from "./SectionTitle";

/** Grupa srodnih podataka u panelu, i u formi i u pregledu. */
export function PanelSection({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId();
  return (
    <section role="group" aria-labelledby={titleId}>
      <div id={titleId} className="wrap-anywhere">
        <SectionTitle>{title}</SectionTitle>
      </div>
      {children}
    </section>
  );
}
