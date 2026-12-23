import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import { PageCard } from "../../components/ui/PageCard";
import { I18N_NAMESPACE } from "../../i18n/namespaces";

export function UsersPage() {
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);
  return (
    <PageCard title={t(`screen.${SCREEN.USERS}`)} width="screen">
      {null}
    </PageCard>
  );
}
