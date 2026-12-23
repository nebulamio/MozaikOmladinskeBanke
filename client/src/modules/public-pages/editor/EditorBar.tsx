import { useEffect, useRef, type ReactNode } from "react";

interface EditorBarProps {
  title: string;
  isEditing: boolean;
  children: ReactNode;
}

/** Traka s dugmadi ostaje vidljiva dok se stranica skrola. */
export function EditorBar({ title, isEditing, children }: EditorBarProps) {
  const heading = useRef<HTMLParagraphElement>(null);

  // Dugme „Uredi stranicu“ nestaje, pa fokus prelazi na traku.
  useEffect(() => {
    if (isEditing) heading.current?.focus({ preventScroll: true });
  }, [isEditing]);

  return (
    <div
      className={`sticky top-[calc(var(--spacing-header)+0.5rem)] z-5 my-4 flex flex-wrap items-center gap-2 rounded-panel border bg-card p-3 shadow-panel ${isEditing ? "border-accent" : "border-divider"}`}
    >
      <p ref={heading} tabIndex={-1} className="mr-auto font-semibold outline-none">
        {title}
      </p>
      {children}
    </div>
  );
}
