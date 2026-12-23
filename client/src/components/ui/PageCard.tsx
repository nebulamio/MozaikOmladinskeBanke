import { useEffect, useId, type ReactNode } from "react";
import { APP_NAME } from "@shared/constants/app.const";

const WIDTH_STYLE = { form: "max-w-form", page: "max-w-page" } as const;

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

  useEffect(() => {
    document.title = `${title} | ${APP_NAME}`;
  }, [title]);

  return (
    <section
      aria-labelledby={titleId}
      className={`mx-auto w-full rounded-card border border-line bg-white p-4 shadow-sm sm:p-7 ${WIDTH_STYLE[width]}`}
    >
      {top}
      <h1 id={titleId} className="mb-4 font-heading text-2xl font-bold text-balance">
        {title}
      </h1>
      {children}
    </section>
  );
}
