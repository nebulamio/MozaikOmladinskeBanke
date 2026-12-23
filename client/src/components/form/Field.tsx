import { useId, type ReactNode } from "react";
import { FieldError, RequiredLabel } from "./FieldLabel";

/** Atributi koje polje za unos mora dobiti da bi bilo vezano za naziv i grešku. */
export interface FieldControlProps {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

interface FieldProps {
  label: string;
  error?: string;
  className?: string;
  isRequired?: boolean;
  /** Sadržaj između polja i greške; čitač ekrana ga čita uz polje. */
  description?: ReactNode;
  children: (control: FieldControlProps) => ReactNode;
}

export function Field({ label, error, className = "", isRequired = true, description, children }: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const descriptionId = `${id}-description`;
  const describedBy = [error && errorId, description && descriptionId].filter(Boolean).join(" ");

  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="font-semibold">
        {isRequired ? <RequiredLabel>{label}</RequiredLabel> : label}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy || undefined })}
      {description && <div id={descriptionId}>{description}</div>}
      <FieldError id={errorId} message={error} />
    </div>
  );
}
