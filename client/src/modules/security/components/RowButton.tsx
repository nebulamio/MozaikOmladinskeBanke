import type { ReactNode } from "react";
import { ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";

/** Ikona u redu liste; `label` govori i nad kojim redom. */
export function RowButton({ label, isDisabled = false, onClick, children }: { label: string; isDisabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-disabled={isDisabled}
      onClick={() => {
        if (!isDisabled) onClick();
      }}
      className={ICON_BUTTON_STYLE}
    >
      {children}
    </button>
  );
}
