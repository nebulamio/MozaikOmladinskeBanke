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
      className={`sticky top-header hidden h-[calc(100dvh-var(--spacing-header))] shrink-0 flex-col self-start border-r border-sidebar-line bg-sidebar [&_:focus-visible]:outline-sidebar-ink text-sidebar-ink lg:flex ${isMini ? "w-sidebar-mini" : "w-sidebar"}`}
    >
      <div className="min-h-0 flex-1 overflow-y-auto p-2.5">
        <ScreenNav screens={screens} isSystemAdmin={isSystemAdmin} isMini={isMini} onExpand={() => setIsMini(false)} />
      </div>
      <button
        type="button"
        aria-label={isMini ? t("nav.expand") : undefined}
        onClick={() => setIsMini(!isMini)}
        className={`mx-2.5 flex min-h-touch items-center gap-3 border-t border-card/70 px-3 font-semibold hover:underline ${isMini ? "justify-center" : ""}`}
      >
        <ChevronIcon className={`size-4 ${isMini ? "" : "rotate-180"}`} />
        {!isMini && t("nav.collapse")}
      </button>
    </aside>
  );
}
