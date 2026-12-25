import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useReturnAfterSignIn } from "../useReturnAfterSignIn";

const TABS = [
  { href: CLIENT_ROUTE.SIGN_IN, label: "switch.signIn" },
  { href: CLIENT_ROUTE.REGISTER, label: "switch.register" },
] as const;

export function AuthSwitch({ current }: { current: (typeof TABS)[number]["href"] }) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const { keepReturn } = useReturnAfterSignIn();
  return (
    <nav aria-label={t("switch.label")} className="mb-8 flex gap-7 border-b border-divider">
      {TABS.map(({ href, label }) => (
        <Link
          key={href}
          href={keepReturn(href)}
          aria-current={href === current ? "page" : undefined}
          className="-mb-px flex min-h-touch items-center border-b-3 border-transparent font-medium text-muted hover:text-brand-strong aria-[current=page]:border-brand-strong aria-[current=page]:font-semibold aria-[current=page]:text-ink"
        >
          {t(label)}
        </Link>
      ))}
    </nav>
  );
}
