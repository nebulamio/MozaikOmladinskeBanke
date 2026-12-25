import { useId, useState } from "react";
import { useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FieldError } from "../../../components/form/FieldLabel";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { Dialog } from "../../../components/ui/Dialog";
import { PlusIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ContentIconView } from "../../public-pages/content/ContentIconView";
import { isContentIcon } from "../../public-pages/content/contentIcons";
import { IconPicker } from "../../public-pages/editor/IconPicker";
import type { CategoryForm } from "./useCategoryForm";

/** Ikona kategorije; bira se iz iste ponude kao ikona kartice na javnoj stranici. */
export function CategoryIconField({ categoryForm }: { categoryForm: CategoryForm }) {
  const { t } = useTranslation(I18N_NAMESPACE.ARTICLES);
  const { t: tIcon } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { field } = useController({ control: categoryForm.form.control, name: "icon" });
  const [isOpen, setIsOpen] = useState(false);
  const labelId = useId();
  const errorId = useId();
  const error = categoryForm.errorOf("icon");
  const icon = field.value ?? "";
  const iconName = isContentIcon(icon) ? tIcon(`icon.name.${icon}`) : icon;

  return (
    <div role="group" aria-labelledby={labelId} className="flex min-w-0 flex-col items-start gap-1.5">
      <p id={labelId} className="font-semibold">
        {t("field.icon")}
      </p>
      <button
        ref={field.ref}
        type="button"
        aria-describedby={error && errorId}
        onClick={() => setIsOpen(true)}
        className={BUTTON_STYLE.secondary}
      >
        {icon === "" ? <PlusIcon className="size-4" /> : <ContentIconView value={icon} />}
        {icon === "" ? tIcon("icon.add") : tIcon("icon.change", { icon: iconName })}
      </button>
      <FieldError id={errorId} message={error} />
      {isOpen && (
        <Dialog title={tIcon("icon.title")} layout="center" onClose={() => setIsOpen(false)}>
          <IconPicker
            value={icon}
            onPick={(picked) => {
              field.onChange(picked);
              setIsOpen(false);
            }}
          />
        </Dialog>
      )}
    </div>
  );
}
