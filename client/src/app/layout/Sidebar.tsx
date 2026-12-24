import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ScreenKey } from "@shared/access/catalog";
import { ChevronIcon } from "../../components/ui/icons";
import { ScreenNav } from "./ScreenNav";

/** Meni na širokom ekranu; skupljen pokazuje samo ikone. */
export function Sidebar({ screens, isSystemAdmin }: { screens: readonly ScreenKey[]; isSystemAdmin: boolean }) {
  const { t } = useTranslation();
  const [isMini, setIsMini] = useState(false);

  return (
    <aside
      className={`sticky top-header hidden h-[calc(100dvh-var(--spacing-header))] shrink-0 flex-col self-start overflow-hidden rounded-tr-shell bg-navy lg:flex ${isMini ? "w-sidebar-mini" : "w-sidebar"}`}
    >
      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-navy-line)_transparent]">
        <ScreenNav screens={screens} isSystemAdmin={isSystemAdmin} isMini={isMini} onExpand={() => setIsMini(false)} />
      </div>
      <button
        type="button"
        aria-label={isMini ? t("nav.expand") : undefined}
        onClick={() => setIsMini(!isMini)}
        className={`flex min-h-12 items-center gap-3 border-t border-navy-line px-6 font-medium text-on-navy transition-colors hover:bg-navy-soft focus-visible:-outline-offset-2 focus-visible:outline-accent ${isMini ? "justify-center" : ""}`}
      >
        <ChevronIcon className={`size-4 ${isMini ? "" : "rotate-180"}`} />
        {!isMini && t("nav.collapse")}
      </button>
    </aside>
  );
}
