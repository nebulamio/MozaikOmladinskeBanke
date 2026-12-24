import { useId } from "react";
import type { IconComponent } from "./icons";
import { Mosaic } from "./mosaic/Mosaic";
import { MOSAIC_HEADER_WINDOW_STYLE } from "./mosaic/mosaicShapes.const";
import { PageTitle } from "./PageTitle";

interface PageHeroProps {
  title: string;
  /** Za ekran iz menija ista ikona kao tamo, da se prepozna i kad je meni skupljen. */
  icon: IconComponent;
  /** Gdje se ekran nalazi u meniju. */
  breadcrumb?: string;
  /** Naziv u kartici browsera, kad stranica ima dijelove na vlastitim adresama. */
  tabTitle?: string;
}

/** Zaglavlje ekrana: ikona, naziv i kockice koje se pomjeraju. */
export function PageHero({ title, icon: Icon, breadcrumb, tabTitle }: PageHeroProps) {
  const titleId = useId();

  return (
    <header className="@container overflow-hidden rounded-panel bg-navy text-on-brand">
      <div className="flex min-h-27 items-center gap-3 pl-4 @lg:min-h-31 @lg:gap-4.5 @lg:pl-7">
        <Icon className="size-9 shrink-0 stroke-[1.6] text-accent @lg:size-11" />
        <div className="min-w-0 flex-1 py-4">
          {breadcrumb && <p className="text-hint font-medium text-on-navy-muted @lg:text-sm">{breadcrumb}</p>}
          <PageTitle id={titleId} title={title} tabTitle={tabTitle} className="leading-tight tracking-tight @lg:text-3xl" />
        </div>
        <div className={`flex shrink-0 items-end justify-end self-stretch overflow-hidden pb-3 ${MOSAIC_HEADER_WINDOW_STYLE}`}>
          <Mosaic shape="header" className="shrink-0" />
        </div>
      </div>
    </header>
  );
}
