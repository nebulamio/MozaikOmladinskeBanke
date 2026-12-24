import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EditableText } from "../editor/EditableText";

interface TextLook {
  className?: string;
  style?: CSSProperties;
}

interface StatTextsProps {
  /** Putanja do brojke. */
  name: string;
  /** Redni broj, za nazive polja. */
  number: number;
  value: TextLook;
  label: TextLook;
}

/** Brojka i njen opis. */
export function StatTexts({ name, number, value, label }: StatTextsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <>
      <EditableText
        name={`${name}.value`}
        as="p"
        label={t("field.statValue", { number })}
        isOptional
        className={`font-heading ${value.className ?? ""}`}
        style={value.style}
      />
      <EditableText
        name={`${name}.label`}
        as="p"
        label={t("field.statLabel", { number })}
        isOptional
        className={label.className}
        style={label.style}
      />
    </>
  );
}
