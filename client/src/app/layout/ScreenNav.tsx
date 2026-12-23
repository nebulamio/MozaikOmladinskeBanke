import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { ACCESS_CATALOG, type ScreenKey } from "@shared/access/catalog";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { SCREEN_ROUTE } from "../clientRoutes.const";

/** Dozvoljeni ekrani po modulima iz kataloga. */
export function ScreenNav({ screens, onNavigate }: { screens: readonly ScreenKey[]; onNavigate?: () => void }) {
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);
  const [location] = useLocation();
  const modules = ACCESS_CATALOG.map(({ module, screens: all }) => ({
    module,
    visible: all.filter(({ screen }) => screens.includes(screen)),
  })).filter(({ visible }) => visible.length > 0);

  return (
    <nav aria-label={t("navigation")} className="space-y-4">
      {modules.map(({ module, visible }) => (
        <div key={module}>
          <h2 className="px-3 pb-1 font-semibold text-muted">{t(`module.${module}`)}</h2>
          <ul>
            {visible.map(({ screen }) => (
              <li key={screen}>
                <Link
                  href={SCREEN_ROUTE[screen]}
                  onClick={onNavigate}
                  aria-current={location === SCREEN_ROUTE[screen] ? "page" : undefined}
                  className="flex min-h-touch items-center rounded-r-field border-l-3 border-transparent px-3 font-semibold hover:bg-surface aria-[current=page]:border-brand-strong aria-[current=page]:bg-surface aria-[current=page]:text-brand-strong"
                >
                  {t(`screen.${screen}`)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
