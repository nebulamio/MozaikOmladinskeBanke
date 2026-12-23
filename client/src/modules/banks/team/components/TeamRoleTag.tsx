import { useTranslation } from "react-i18next";
import type { TeamRole } from "@shared/constants/teamRole.const";
import { Tag } from "../../../../components/ui/Tag";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";

export function TeamRoleTag({ role }: { role: TeamRole }) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  return <Tag tone="success">{t(`teamRole.${role}`)}</Tag>;
}
