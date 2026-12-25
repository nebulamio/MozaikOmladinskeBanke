import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { INPUT_STYLE } from "./inputStyles";

interface SelectInputProps extends Omit<ComponentPropsWithoutRef<"select">, "children" | "className"> {
  /** Prazna opcija; polje koje uvijek ima vrijednost je nema. */
  placeholder?: string;
  options: readonly { value: string; label: string }[];
}

export const SelectInput = forwardRef<HTMLSelectElement, SelectInputProps>(function SelectInput(
  { placeholder, options, ...props },
  ref,
) {
  return (
    <select ref={ref} aria-label={placeholder} aria-required="true" className={INPUT_STYLE} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
});
