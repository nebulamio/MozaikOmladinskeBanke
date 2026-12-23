import { useTranslation } from "react-i18next";
import { NOTIFICATION_ACTION, type NotificationAction } from "@shared/constants/notification.const";
import { SelectFilter } from "../../../components/list/filters";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

const ACTIONS = Object.values(NOTIFICATION_ACTION);

interface ActionFilterProps {
  value: NotificationAction | undefined;
  onChange: (action: NotificationAction | undefined) => void;
}

/** Izbor šablona; isti na oba ekrana. */
export function ActionFilter({ value, onChange }: ActionFilterProps) {
  const { t } = useTranslation(I18N_NAMESPACE.NOTIFICATIONS);
  return (
    <SelectFilter
      label={t("field.template")}
      emptyLabel={t("filter.allTemplates")}
      options={ACTIONS.map((action) => ({ value: action, label: t(`action.${action}`) }))}
      value={value}
      onChange={(selected) => onChange(ACTIONS.find((action) => action === selected))}
    />
  );
}
