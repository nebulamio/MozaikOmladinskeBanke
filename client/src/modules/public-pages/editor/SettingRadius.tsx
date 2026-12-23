import { useTranslation } from "react-i18next";
import { BUTTON_RADIUS } from "@shared/constants/pageBlock.const";
import { Field } from "../../../components/form/Field";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { usePageField } from "./usePageField";

export function SettingRadius({ name }: { name: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { field, error } = usePageField(name);
  return (
    <Field label={t("setting.radius", { radius: field.value })} error={error} isRequired={false} className="text-left text-sm">
      {(control) => (
        <input
          {...control}
          {...field}
          type="range"
          min={BUTTON_RADIUS.MIN}
          max={BUTTON_RADIUS.MAX}
          onChange={(event) => field.onChange(event.target.valueAsNumber)}
          className="min-h-touch w-full accent-brand-strong"
        />
      )}
    </Field>
  );
}
