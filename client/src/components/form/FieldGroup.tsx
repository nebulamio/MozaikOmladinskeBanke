import { useId, type ReactNode } from "react";
import { FieldError, RequiredLabel } from "./FieldLabel";

/** Atributi koje svaka kontrola grupe mora dobiti da bi bila vezana za grešku i napomenu. */
export interface GroupControlProps {
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

interface FieldGroupProps {
  label: string;
  error?: string;
  hint?: string;
  isRequired?: boolean;
  className?: string;
  children: (control: GroupControlProps) => ReactNode;
}

/** Jedan podatak koji se unosi kroz više kontrola (datum, izbor, kod). */
export function FieldGroup({ label, error, hint, isRequired = true, className = "", children }: FieldGroupProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(" ") || undefined;

  return (
    <fieldset aria-describedby={describedBy} className={`min-w-0 ${className}`}>
      <legend className="mb-1.5 font-semibold">
        {isRequired ? <RequiredLabel>{label}</RequiredLabel> : label}
      </legend>
      <div className="flex flex-col gap-1.5">
        {children({ "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
        {hint && (
          <p id={hintId} className="text-hint text-muted">
            {hint}
          </p>
        )}
        <FieldError id={errorId} message={error} />
      </div>
    </fieldset>
  );
}
