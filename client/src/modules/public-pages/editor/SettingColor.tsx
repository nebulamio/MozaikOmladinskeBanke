import { useId } from "react";
import { useTranslation } from "react-i18next";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ColorSwatches } from "./ColorSwatches";
import { COLOR_SETTINGS, type ColorSetting } from "./settings.const";
import { usePageField } from "./usePageField";

export function SettingColor({ name, setting }: { name: string; setting: ColorSetting }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const labelId = useId();
  const { field } = usePageField(name);
  return (
    <div role="group" aria-labelledby={labelId} className="space-y-1.5 text-left text-sm">
      <p id={labelId} className="font-semibold">
        {t(`setting.${setting}`)}
      </p>
      <ColorSwatches
        palette={COLOR_SETTINGS[setting]}
        value={field.value}
        onPick={field.onChange}
        onPickCustom={field.onChange}
      />
    </div>
  );
}
