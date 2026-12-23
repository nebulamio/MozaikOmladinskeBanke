import { useTranslation } from "react-i18next";
import { Field } from "../../../components/form/Field";
import { INPUT_STYLE } from "../../../components/form/inputStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { SELECT_SETTINGS, type SelectSetting } from "./settings.const";
import { usePageField } from "./usePageField";

/** Izbor izgleda; uvijek ima vrijednost, pa nema praznog izbora. */
export function SettingSelect({ name, setting }: { name: string; setting: SelectSetting }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { field, error } = usePageField(name);
  return (
    <Field label={t(`setting.${setting}`)} error={error} isRequired={false} className="text-left text-sm">
      {(control) => (
        <select {...control} {...field} className={INPUT_STYLE}>
          {Object.values(SELECT_SETTINGS[setting]).map((value) => (
            <option key={value} value={value}>
              {t(`option.${value}`)}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
