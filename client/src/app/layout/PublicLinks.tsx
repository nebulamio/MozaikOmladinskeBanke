import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { CLIENT_ROUTE } from "../clientRoutes.const";

const LINKS = [
  { path: CLIENT_ROUTE.YOUTH_BANKS, label: "nav.youthBanks" },
  { path: CLIENT_ROUTE.CALLS, label: "nav.calls" },
  { path: CLIENT_ROUTE.SUPPORT_PROJECTS, label: "nav.supportProjects" },
  { path: CLIENT_ROUTE.RESULTS, label: "nav.results" },
] as const;

/** Javne stranice: u headeru, a na uskom ekranu u meniju. */
export function PublicLinks({ className, onNavigate }: { className: string; onNavigate?: () => void }) {
  const { t } = useTranslation();
  const [location] = useLocation();
  return (
    <nav aria-label={t("nav.publicPages")} className={className}>
      {LINKS.map(({ path, label }) => (
        <Link
          key={path}
          href={path}
          onClick={onNavigate}
          aria-current={location === path ? "page" : undefined}
          className="flex min-h-touch items-center px-3 font-medium whitespace-nowrap decoration-brand decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline"
        >
          {t(label)}
        </Link>
      ))}
    </nav>
  );
}
