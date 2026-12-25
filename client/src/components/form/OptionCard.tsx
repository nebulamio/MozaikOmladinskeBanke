import { forwardRef, type ComponentPropsWithoutRef } from "react";

interface OptionCardProps extends Omit<ComponentPropsWithoutRef<"input">, "type" | "className"> {
  type: "radio" | "checkbox";
  label: string;
}

/** Jedna opcija izbora; cijela kartica je površina za dodir. */
export const OptionCard = forwardRef<HTMLInputElement, OptionCardProps>(function OptionCard({ label, ...props }, ref) {
  return (
    <label className="flex min-h-touch cursor-pointer items-center gap-2.5 rounded-field border border-field bg-card px-3.5 py-2 has-checked:border-brand has-checked:bg-surface has-aria-invalid:border-danger">
      <input ref={ref} className="size-4 flex-none accent-brand-strong" {...props} />
      <span className="min-w-0 wrap-anywhere">{label}</span>
    </label>
  );
});
