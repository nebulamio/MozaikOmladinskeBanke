import { useTranslation } from "react-i18next";
import { BLOCK_TYPE, type BlockType } from "@shared/constants/pageBlock.const";
import { Dialog } from "../../../components/ui/Dialog";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

const TYPES = Object.values(BLOCK_TYPE);

interface AddBlockDialogProps {
  isColumn: boolean;
  onAdd: (type: BlockType) => void;
  onClose: () => void;
}

export function AddBlockDialog({ isColumn, onAdd, onClose }: AddBlockDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <Dialog title={t("zone.chooseType")} layout="center" onClose={onClose}>
      <ul className="grid grid-cols-2 gap-2">
        {TYPES.filter((type) => !isColumn || type !== BLOCK_TYPE.COLUMNS).map((type) => (
          <li key={type}>
            <button
              type="button"
              onClick={() => onAdd(type)}
              className="h-full min-h-touch w-full rounded-field border border-divider p-3 text-left hover:border-brand hover:bg-row"
            >
              <span className="block font-semibold">{t(`block.${type}.name`)}</span>
              <span className="block text-hint text-muted">{t(`block.${type}.description`)}</span>
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
