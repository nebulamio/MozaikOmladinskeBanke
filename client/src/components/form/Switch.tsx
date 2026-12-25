import type { ComponentPropsWithoutRef } from "react";

type SwitchProps = Omit<ComponentPropsWithoutRef<"input">, "type" | "role" | "className">;

/** Prekidač koji važi odmah, bez dugmeta za slanje; za izbor koji se šalje s formom je `Checkbox`. */
export function Switch(props: SwitchProps) {
  return (
    <span className="relative inline-flex h-6 w-11 shrink-0">
      <input
        {...props}
        type="checkbox"
        role="switch"
        className="peer h-6 w-11 cursor-pointer appearance-none rounded-full border border-field bg-soft transition-colors checked:border-brand-strong checked:bg-brand-strong aria-disabled:cursor-progress forced-colors:appearance-auto"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 left-1 size-4 rounded-full bg-muted transition-transform peer-checked:translate-x-5 peer-checked:bg-on-brand motion-reduce:transition-none forced-colors:hidden"
      />
    </span>
  );
}
