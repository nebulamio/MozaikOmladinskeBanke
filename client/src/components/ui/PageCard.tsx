import { useEffect, useId, useRef, type ReactNode } from "react";
import { APP_NAME } from "@shared/constants/app.const";

const WIDTH_STYLE = { form: "max-w-form", page: "max-w-page" } as const;

/** Prvi ekran poslije učitavanja stranice; na njemu fokus ostaje gdje ga browser postavi. */
let firstPageId: string | null = null;

interface PageCardProps {
  title: string;
  width: keyof typeof WIDTH_STYLE;
  /** Sadržaj iznad naslova, npr. izbor između prijave i registracije. */
  top?: ReactNode;
  children: ReactNode;
}

/** Kartica javnog ekrana; naslov je i naslov kartice u browseru. */
export function PageCard({ title, width, top, children }: PageCardProps) {
  const titleId = useId();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.title = `${title} | ${APP_NAME}`;
  }, [title]);

  // Bez ovoga tastatura i čitač ekrana poslije prelaska ostaju bez mjesta na stranici.
  // Ekran koji fokusira svoje polje (kod iz emaila) to radi poslije, pa njegov fokus ostaje.
  useEffect(() => {
    firstPageId ??= titleId;
    if (firstPageId !== titleId) heading.current?.focus({ preventScroll: true });
  }, [titleId]);

  return (
    <section
      aria-labelledby={titleId}
      className={`mx-auto w-full rounded-card border border-line bg-card p-4 shadow-sm sm:p-7 ${WIDTH_STYLE[width]}`}
    >
      {top}
      <h1
        ref={heading}
        id={titleId}
        tabIndex={-1}
        className="mb-4 font-heading text-2xl font-bold text-balance wrap-anywhere outline-none"
      >
        {title}
      </h1>
      {children}
    </section>
  );
}
