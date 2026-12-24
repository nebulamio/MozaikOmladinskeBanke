import { forwardRef } from "react";
import { BUTTON_STYLE } from "./buttonStyles";
import { PlusIcon } from "./icons";

/** Glavna radnja liste, u svom redu iznad filtera. */
export const CreateButton = forwardRef<HTMLButtonElement, { label: string; onClick: () => void }>(function CreateButton(
  { label, onClick },
  ref,
) {
  return (
    <button ref={ref} type="button" onClick={onClick} className={BUTTON_STYLE.primary}>
      <PlusIcon className="size-4" />
      {label}
    </button>
  );
});
