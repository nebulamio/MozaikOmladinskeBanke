import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

/** Naziv obaveznog polja: zvjezdica za oko, riječ za čitač ekrana. */
export function RequiredLabel({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <>
      {children}{" "}
      <span aria-hidden="true" className="text-danger">
        *
      </span>
      <span className="sr-only">({t("field.required")})</span>
    </>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-[13px] font-medium text-danger">
      {message}
    </p>
  );
}
