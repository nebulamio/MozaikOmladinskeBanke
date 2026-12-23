import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import { PageCard } from "../../components/ui/PageCard";
import { I18N_NAMESPACE } from "../../i18n/namespaces";

export function PackagesPage() {
  const { t } = useTranslation(I18N_NAMESPACE.ACCESS);
  return (
    <PageCard title={t(`screen.${SCREEN.PACKAGES}`)} width="screen">
      {null}
    </PageCard>
  );
}
