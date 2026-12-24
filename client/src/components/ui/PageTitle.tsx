import { useEffect, useRef } from "react";
import { APP_NAME } from "@shared/constants/app.const";

/** Prvi ekran poslije učitavanja stranice; na njemu fokus ostaje gdje ga browser postavi. */
let firstPageId: string | null = null;

interface PageTitleProps {
  id: string;
  title: string;
  /** Naziv u kartici browsera, kad se razlikuje od naslova. */
  tabTitle?: string;
  className?: string;
}

/** Glavni naslov ekrana: ide i u karticu browsera, a poslije prelaska na drugi ekran dobija fokus. */
export function PageTitle({ id, title, tabTitle = title, className = "" }: PageTitleProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.title = `${tabTitle} | ${APP_NAME}`;
  }, [tabTitle]);

  // Bez ovoga tastatura i čitač ekrana poslije prelaska ostaju bez mjesta na stranici.
  // Ekran koji fokusira svoje polje (kod iz emaila) to radi poslije, pa njegov fokus ostaje.
  useEffect(() => {
    firstPageId ??= id;
    if (firstPageId !== id) heading.current?.focus({ preventScroll: true });
  }, [id]);

  return (
    <h1
      ref={heading}
      id={id}
      tabIndex={-1}
      className={`font-heading text-2xl font-bold wrap-anywhere outline-none ${className}`}
    >
      {title}
    </h1>
  );
}
