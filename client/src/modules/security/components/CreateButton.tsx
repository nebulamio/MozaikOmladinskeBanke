import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { PlusIcon } from "../../../components/ui/icons";

/** Glavna radnja liste, u svom redu iznad filtera. */
export function CreateButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={BUTTON_STYLE.primary}>
      <PlusIcon className="size-4" />
      {label}
    </button>
  );
}
