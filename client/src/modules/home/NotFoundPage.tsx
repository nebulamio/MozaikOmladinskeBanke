import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { CLIENT_ROUTE } from "../../app/clientRoutes.const";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { PageCard } from "../../components/ui/PageCard";

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <PageCard title={t("notFound.title")} width="form">
      <Link href={CLIENT_ROUTE.HOME} className={`${BUTTON_STYLE.primary} w-full`}>
        {t("notFound.home")}
      </Link>
    </PageCard>
  );
}
