import { useId, type ReactNode } from "react";
import { FieldError, RequiredLabel } from "./FieldLabel";

interface FieldGroupProps {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

/** Jedan podatak koji se unosi kroz više kontrola (datum, izbor, kod). */
export function FieldGroup({ label, error, hint, className = "", children }: FieldGroupProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(" ");

  return (
    <fieldset aria-describedby={describedBy || undefined} className={`min-w-0 ${className}`}>
      <legend className="mb-1.5 font-semibold">
        <RequiredLabel>{label}</RequiredLabel>
      </legend>
      <div className="flex flex-col gap-1.5">
        {children}
        {hint && (
          <p id={hintId} className="text-[13px] text-muted">
            {hint}
          </p>
        )}
        <FieldError id={errorId} message={error} />
      </div>
    </fieldset>
  );
}
