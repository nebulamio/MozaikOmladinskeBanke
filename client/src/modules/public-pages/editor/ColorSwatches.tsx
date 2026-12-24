import { useTranslation } from "react-i18next";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { COLOR_NAME, COLOR_PALETTE, type ColorPalette } from "../content/contentColors.const";

interface ColorSwatchesProps {
  palette: ColorPalette;
  value: string;
  onPick: (color: string) => void;
  /** Slobodan izbor; browser ga javlja i dok osoba pomjera birač. */
  onPickCustom: (color: string) => void;
}

/** Ponuđene boje i slobodan izbor. */
export function ColorSwatches({ palette, value, onPick, onPickCustom }: ColorSwatchesProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <div className="flex flex-wrap items-center gap-1">
      {COLOR_PALETTE[palette].map((color) => (
        <button
          key={color}
          type="button"
          aria-label={t(`color.name.${COLOR_NAME[color]}`)}
          title={t(`color.name.${COLOR_NAME[color]}`)}
          aria-pressed={color === value}
          onClick={() => onPick(color)}
          className="group grid size-touch place-items-center rounded-full md:size-control"
        >
          <span
            style={{ backgroundColor: color }}
            className="size-7 rounded-full border border-field group-aria-pressed:outline-3 group-aria-pressed:outline-offset-2 group-aria-pressed:outline-ink"
          />
        </button>
      ))}
      <input
        type="color"
        aria-label={t("color.custom")}
        title={t("color.custom")}
        value={value}
        onChange={(event) => onPickCustom(event.target.value)}
        className="size-touch cursor-pointer rounded-field border border-field bg-card p-1 md:size-control"
      />
    </div>
  );
}
