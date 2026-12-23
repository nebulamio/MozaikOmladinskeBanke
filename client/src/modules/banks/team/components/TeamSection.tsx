import { useId, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { SectionTitle } from "../../../../components/ui/SectionTitle";
import { RemoveMemberDialog, type RemovedMember } from "./RemoveMemberDialog";

interface TeamSectionProps {
  title: string;
  onRemoved: (message: string) => void;
  children: (askToRemove: (member: RemovedMember) => void) => ReactNode;
}

/** Spisak dodjela s potvrdom uklanjanja; kad red nestane, fokus ide na naslov spiska. */
export function TeamSection({ title, onRemoved, children }: TeamSectionProps) {
  const [removed, setRemoved] = useState<RemovedMember | null>(null);
  const titleId = useId();
  const heading = useRef<HTMLDivElement>(null);
  return (
    <section aria-labelledby={titleId}>
      <div id={titleId} ref={heading} tabIndex={-1}>
        <SectionTitle>{title}</SectionTitle>
      </div>
      {children(setRemoved)}
      {removed && (
        <RemoveMemberDialog
          member={removed}
          onRemoved={(message) => {
            flushSync(() => setRemoved(null));
            heading.current?.focus();
            onRemoved(message);
          }}
          onClose={() => {
            flushSync(() => setRemoved(null));
            // Red je mogao nestati dok je pitanje bilo otvoreno, a s njim i dugme koje bi dobilo fokus.
            if (document.activeElement === document.body) heading.current?.focus();
          }}
        />
      )}
    </section>
  );
}
