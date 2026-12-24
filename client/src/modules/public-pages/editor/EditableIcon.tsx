import { useState, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { Dialog } from "../../../components/ui/Dialog";
import { PlusIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ContentIconView } from "../content/ContentIconView";
import { isContentIcon } from "../content/contentIcons";
import { IconPicker } from "./IconPicker";
import { useIsEditing, usePageValue } from "./PageContentContext";
import { usePageField } from "./usePageField";

interface EditableIconProps {
  name: string;
  /** Okvir oko ikone. */
  className?: string;
  style?: CSSProperties;
}

/** Ikona je ukras i smije je ne biti; u uređivanju je dugme koje otvara izbor. */
export function EditableIcon(props: EditableIconProps) {
  return useIsEditing() ? <IconEditor {...props} /> : <IconView {...props} />;
}

function IconView({ name, className, style }: EditableIconProps) {
  const value = usePageValue<string>(name);
  return value === "" ? null : (
    <span className={className} style={style}>
      <ContentIconView value={value} />
    </span>
  );
}

function IconEditor({ name, className = "", style }: EditableIconProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const [isOpen, setIsOpen] = useState(false);
  const { field } = usePageField(name);
  const value: string = field.value;
  const label =
    value === "" ? t("icon.add") : t("icon.change", { icon: isContentIcon(value) ? t(`icon.name.${value}`) : value });
  return (
    <>
      <button
        ref={field.ref}
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={label}
        className={`min-h-touch min-w-touch outline-2 outline-offset-2 outline-field outline-dashed ${className}`}
        style={style}
      >
        {value === "" ? <PlusIcon /> : <ContentIconView value={value} />}
      </button>
      {isOpen && (
        <Dialog title={t("icon.title")} layout="center" onClose={() => setIsOpen(false)}>
          <IconPicker
            value={value}
            onPick={(icon) => {
              field.onChange(icon);
              setIsOpen(false);
            }}
          />
        </Dialog>
      )}
    </>
  );
}
