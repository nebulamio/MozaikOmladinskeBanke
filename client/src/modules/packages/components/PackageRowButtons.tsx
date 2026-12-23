import { useTranslation } from "react-i18next";
import type { PackageListItem } from "@shared/api/accessContract";
import { ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { PencilIcon, TrashIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

interface PackageRowButtonsProps {
  item: PackageListItem;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

/** Paket koji pravi aplikacija se ne briše. */
export function PackageRowButtons({ item, canDelete, onEdit, onDelete }: PackageRowButtonsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PACKAGES);
  const { name } = item;

  return (
    <div className="flex justify-end">
      <button type="button" onClick={onEdit} aria-label={t("button.edit", { name })} className={ICON_BUTTON_STYLE}>
        <PencilIcon />
      </button>
      {canDelete && (
        <button type="button" onClick={onDelete} aria-label={t("button.delete", { name })} className={ICON_BUTTON_STYLE}>
          <TrashIcon />
        </button>
      )}
    </div>
  );
}
