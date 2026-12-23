import type { ComponentPropsWithoutRef } from "react";
import { CheckIcon } from "../ui/icons";

/** Kvačica koja ostaje jasno vidljiva i kad je kućica onemogućena; browser je tada izblijedi. */
export function Checkbox(props: Omit<ComponentPropsWithoutRef<"input">, "type" | "className">) {
  return (
    <span className="relative inline-flex size-5 shrink-0">
      <input
        {...props}
        type="checkbox"
        className="peer size-5 appearance-none rounded border border-field bg-card checked:border-brand-strong checked:bg-brand-strong disabled:cursor-not-allowed disabled:bg-surface disabled:checked:border-muted disabled:checked:bg-muted forced-colors:appearance-auto"
      />
      <CheckIcon className="pointer-events-none absolute inset-0.5 hidden size-4 text-on-brand peer-checked:block forced-colors:hidden" />
    </span>
  );
}
