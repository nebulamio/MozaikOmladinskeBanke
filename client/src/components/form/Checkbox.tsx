import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { CheckIcon } from "../ui/icons";

type CheckboxProps = Omit<ComponentPropsWithoutRef<"input">, "type" | "className">;

/**
 * Kvačica koja ostaje jasno vidljiva i kad je kućica onemogućena; browser je tada izblijedi.
 * `aria-disabled` izgleda isto kao `disabled`, a promjenu zaustavlja onaj ko ga postavi.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(props, ref) {
  return (
    <span className="relative inline-flex size-5 shrink-0">
      <input
        {...props}
        ref={ref}
        type="checkbox"
        className="peer size-5 appearance-none rounded border border-field bg-card checked:border-brand-strong checked:bg-brand-strong disabled:cursor-not-allowed disabled:bg-surface disabled:checked:border-muted disabled:checked:bg-muted aria-disabled:cursor-not-allowed aria-disabled:bg-surface aria-disabled:checked:border-muted aria-disabled:checked:bg-muted forced-colors:appearance-auto"
      />
      <CheckIcon className="pointer-events-none absolute inset-0.5 hidden size-4 text-on-brand peer-checked:block forced-colors:hidden" />
    </span>
  );
});
