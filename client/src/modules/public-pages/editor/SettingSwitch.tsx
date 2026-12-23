import { useTranslation } from "react-i18next";
import { Checkbox } from "../../../components/form/Checkbox";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import type { SwitchSetting } from "./settings.const";
import { usePageField } from "./usePageField";

export function SettingSwitch({ name, setting }: { name: string; setting: SwitchSetting }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { field } = usePageField(name);
  return (
    <label className="flex min-h-touch items-center gap-2 text-sm font-semibold">
      <Checkbox
        name={field.name}
        checked={field.value}
        onChange={(event) => field.onChange(event.target.checked)}
        onBlur={field.onBlur}
      />
      {t(`setting.${setting}`)}
    </label>
  );
}
