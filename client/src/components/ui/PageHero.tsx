import { useId } from "react";
import { PageTitle } from "./PageTitle";

interface PageHeroProps {
  title: string;
  /** Gdje se ekran nalazi u meniju. */
  breadcrumb?: string;
  /** Naziv u kartici browsera, kad stranica ima dijelove na vlastitim adresama. */
  tabTitle?: string;
}

/** Zaglavlje ekrana s nazivom. */
export function PageHero({ title, breadcrumb, tabTitle }: PageHeroProps) {
  const titleId = useId();

  return (
    <header className="relative overflow-hidden rounded-panel border border-divider bg-hero px-5 py-5 shadow-panel">
      <span aria-hidden="true" className="absolute -top-28 -right-16 size-56 rounded-full bg-card/55" />
      <span aria-hidden="true" className="absolute -bottom-20 left-[38%] size-30 rounded-full bg-divider/50" />
      {breadcrumb && <p className="relative text-hint font-semibold text-muted">{breadcrumb}</p>}
      <PageTitle id={titleId} title={title} tabTitle={tabTitle} className="relative" />
    </header>
  );
}
