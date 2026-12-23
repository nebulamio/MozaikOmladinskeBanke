import { useTranslation } from "react-i18next";
import type { PackageListItem } from "@shared/api/accessContract";
import { SYSTEM_PACKAGE } from "@shared/constants/package.const";
import { ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { EyeIcon, PencilIcon, TrashIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

interface PackageRowButtonsProps {
  item: PackageListItem;
  canEdit: boolean;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/** Olovka kad se paket može mijenjati, inače oko. */
export function PackageRowButtons({ item, canEdit, onView, onEdit, onDelete }: PackageRowButtonsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PACKAGES);
  const { name, systemKey } = item;

  return (
    <div className="flex justify-end gap-1 md:justify-start">
      {canEdit && systemKey !== SYSTEM_PACKAGE.SYSTEM_ADMIN ? (
        <button type="button" onClick={onEdit} aria-label={t("button.edit", { name })} className={ICON_BUTTON_STYLE}>
          <PencilIcon />
        </button>
      ) : (
        <button type="button" onClick={onView} aria-label={t("button.view", { name })} className={ICON_BUTTON_STYLE}>
          <EyeIcon />
        </button>
      )}
      {canEdit && systemKey === null && (
        <button type="button" onClick={onDelete} aria-label={t("button.delete", { name })} className={ICON_BUTTON_STYLE}>
          <TrashIcon />
        </button>
      )}
    </div>
  );
}
