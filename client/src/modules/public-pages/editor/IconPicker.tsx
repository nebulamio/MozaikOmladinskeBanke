import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CONTENT_ICON, EMOJI_MAX_LENGTH } from "@shared/constants/pageBlock.const";
import { Field } from "../../../components/form/Field";
import { TextInput } from "../../../components/form/TextInput";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ContentIconView } from "../content/ContentIconView";
import { isContentIcon } from "../content/contentIcons";

interface IconPickerProps {
  value: string;
  onPick: (icon: string) => void;
}

/** Ikona iz ponude, emoji ili bez ikone. */
export function IconPicker({ value, onPick }: IconPickerProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const [emoji, setEmoji] = useState(isContentIcon(value) ? "" : value);
  const pickEmoji = () => emoji.trim() !== "" && onPick(emoji.trim());
  return (
    <div className="space-y-4">
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(var(--spacing-touch),1fr))] gap-1">
        {Object.values(CONTENT_ICON).map((icon) => (
          <li key={icon}>
            <button
              type="button"
              aria-label={t(`icon.name.${icon}`)}
              title={t(`icon.name.${icon}`)}
              aria-pressed={icon === value}
              onClick={() => onPick(icon)}
              className="grid size-touch place-items-center rounded-field text-ink hover:bg-soft aria-pressed:bg-brand-strong aria-pressed:text-on-brand"
            >
              <ContentIconView value={icon} />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-end gap-2 border-t border-divider pt-4">
        <Field label={t("icon.emoji")} isRequired={false} className="min-w-32 flex-1">
          {(control) => (
            <TextInput
              {...control}
              aria-required={false}
              value={emoji}
              maxLength={EMOJI_MAX_LENGTH}
              placeholder="🚀"
              onChange={(event) => setEmoji(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                // Enter ovdje ne smije sačuvati blok ni stranicu.
                event.preventDefault();
                pickEmoji();
              }}
            />
          )}
        </Field>
        <button type="button" onClick={pickEmoji} aria-disabled={emoji.trim() === ""} className={BUTTON_STYLE.primary}>
          {t("icon.useEmoji")}
        </button>
        {value !== "" && (
          <button type="button" onClick={() => onPick("")} className={BUTTON_STYLE.secondary}>
            {t("icon.remove")}
          </button>
        )}
      </div>
    </div>
  );
}
