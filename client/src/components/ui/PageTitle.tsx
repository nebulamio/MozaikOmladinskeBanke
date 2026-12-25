import { useEffect, useRef, type RefObject } from "react";
import { APP_NAME } from "@shared/constants/app.const";
import { useDocumentTitle } from "./useDocumentTitle";

/** Prvi ekran poslije učitavanja stranice; na njemu fokus ostaje gdje ga browser postavi. */
let firstPageId: string | null = null;

interface PageTitleProps {
  id: string;
  title: string;
  /** Naziv u kartici browsera, kad se razlikuje od naslova. */
  tabTitle?: string;
  className?: string;
}

/**
 * Naslov ekrana dobija fokus poslije prelaska s drugog ekrana; bez toga tastatura i čitač ekrana ostaju bez mjesta
 * na stranici. Ekran koji fokusira svoje polje (kod iz emaila) to radi poslije, pa njegov fokus ostaje.
 */
export function usePageHeadingFocus(id: string): RefObject<HTMLHeadingElement> {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    firstPageId ??= id;
    if (firstPageId !== id) heading.current?.focus({ preventScroll: true });
  }, [id]);
  return heading;
}

/** Glavni naslov ekrana: ide i u karticu browsera, a poslije prelaska na drugi ekran dobija fokus. */
export function PageTitle({ id, title, tabTitle = title, className = "" }: PageTitleProps) {
  const heading = usePageHeadingFocus(id);
  useDocumentTitle(`${tabTitle} | ${APP_NAME}`);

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
