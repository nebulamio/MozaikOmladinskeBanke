import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CONTENT_ICON, type ContentIcon } from "@shared/constants/pageBlock.const";
import { Dialog } from "../../../components/ui/Dialog";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { CONTENT_ICONS } from "../content/contentIcons";
import { useIsEditing, usePageValue } from "./PageContentContext";
import { usePageField } from "./usePageField";

interface EditableIconProps {
  name: string;
  /** Okvir oko ikone. */
  className?: string;
}

/** Ikona je ukras; u uređivanju je dugme koje otvara izbor. */
export function EditableIcon(props: EditableIconProps) {
  return useIsEditing() ? <IconEditor {...props} /> : <IconView {...props} />;
}

function IconView({ name, className = "" }: EditableIconProps) {
  const Icon = CONTENT_ICONS[usePageValue<ContentIcon>(name)];
  return (
    <span className={className}>
      <Icon className="size-6" />
    </span>
  );
}

function IconEditor({ name, className = "" }: EditableIconProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const [isOpen, setIsOpen] = useState(false);
  const { field } = usePageField(name);
  const value: ContentIcon = field.value;
  const Icon = CONTENT_ICONS[value];
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={t("icon.change", { icon: t(`icon.name.${value}`) })}
        className={`outline-2 outline-offset-2 outline-field outline-dashed ${className}`}
      >
        <Icon className="size-6" />
      </button>
      {isOpen && (
        <Dialog title={t("icon.title")} layout="center" onClose={() => setIsOpen(false)}>
          <ul className="grid grid-cols-5 gap-2">
            {Object.values(CONTENT_ICON).map((icon) => {
              const Option = CONTENT_ICONS[icon];
              return (
                <li key={icon}>
                  <button
                    type="button"
                    aria-label={t(`icon.name.${icon}`)}
                    aria-pressed={icon === value}
                    onClick={() => {
                      field.onChange(icon);
                      setIsOpen(false);
                    }}
                    className="grid size-touch place-items-center rounded-field text-ink hover:bg-soft aria-pressed:bg-brand-strong aria-pressed:text-on-brand"
                  >
                    <Option className="size-6" />
                  </button>
                </li>
              );
            })}
          </ul>
        </Dialog>
      )}
    </>
  );
}
