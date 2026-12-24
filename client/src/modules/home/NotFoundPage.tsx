import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { CLIENT_ROUTE } from "../../app/clientRoutes.const";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { PageCard } from "../../components/ui/PageCard";
import { useCurrentUser } from "../auth/useCurrentUser";

export function NotFoundPage() {
  const { t } = useTranslation();
  const { data: user } = useCurrentUser();
  return (
    <PageCard title={t("notFound.title")} width="form">
      <Link href={user ? CLIENT_ROUTE.HOME : CLIENT_ROUTE.LANDING} className={`${BUTTON_STYLE.primary} w-full`}>
        {t("notFound.home")}
      </Link>
    </PageCard>
  );
}
