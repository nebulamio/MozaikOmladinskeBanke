import { useId, type ReactNode } from "react";
import { SectionTitle } from "../../../components/ui/SectionTitle";

/** Grupa srodnih podataka godine, i u formi i u pregledu. */
export function YearSection({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId();
  return (
    <section role="group" aria-labelledby={titleId}>
      <div id={titleId}>
        <SectionTitle>{title}</SectionTitle>
      </div>
      {children}
    </section>
  );
}
