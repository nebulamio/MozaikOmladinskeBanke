import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

const TABS = [
  { href: CLIENT_ROUTE.SIGN_IN, label: "switch.signIn" },
  { href: CLIENT_ROUTE.REGISTER, label: "switch.register" },
] as const;

export function AuthSwitch({ current }: { current: (typeof TABS)[number]["href"] }) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  return (
    <nav aria-label={t("switch.label")} className="mb-5 grid grid-cols-2 rounded-field border border-line">
      {TABS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={href === current ? "page" : undefined}
          className="flex min-h-touch items-center justify-center rounded-field border-b-4 border-transparent font-semibold text-muted hover:text-brand-strong aria-[current=page]:border-brand-strong aria-[current=page]:bg-surface aria-[current=page]:text-brand-strong"
        >
          {t(label)}
        </Link>
      ))}
    </nav>
  );
}
