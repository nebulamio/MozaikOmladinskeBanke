import { useId, type ReactNode } from "react";
import { PageTitle } from "./PageTitle";

const WIDTH_STYLE = { form: "max-w-form", page: "max-w-page" } as const;

interface PageCardProps {
  title: string;
  width: keyof typeof WIDTH_STYLE;
  /** Sadržaj iznad naslova, npr. izbor između prijave i registracije. */
  top?: ReactNode;
  children: ReactNode;
}

/** Cijela stranica u jednoj kartici: prijava, registracija, pravni tekst, poruka. */
export function PageCard({ title, width, top, children }: PageCardProps) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className={`mx-auto w-full rounded-card border border-line bg-card p-4 shadow-sm sm:p-7 ${WIDTH_STYLE[width]}`}
    >
      {top}
      <PageTitle id={titleId} title={title} className="mb-4 text-balance" />
      {children}
    </section>
  );
}
