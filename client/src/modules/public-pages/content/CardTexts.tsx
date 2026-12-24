import { useTranslation } from "react-i18next";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EditableText } from "../editor/EditableText";
import { useContentHeadingTag } from "./HeadingLevel";

interface CardTextProps {
  /** Putanja do kartice. */
  name: string;
  /** Redni broj kartice, za nazive polja. */
  number: number;
}

export function CardTitle({ name, number, className }: CardTextProps & { className: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <EditableText
      name={`${name}.title`}
      as={useContentHeadingTag()}
      label={t("field.cardTitle", { number })}
      isOptional
      className={`font-heading ${className}`}
    />
  );
}

/** Podnaslov i opis; nijedno nije obavezno. */
export function CardDetails({ name, number }: CardTextProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <>
      <EditableText
        name={`${name}.subtitle`}
        as="p"
        label={t("field.cardSubtitle", { number })}
        isOptional
        className="font-semibold text-muted"
      />
      <EditableText
        name={`${name}.description`}
        as="p"
        label={t("field.cardDescription", { number })}
        isOptional
        className="text-muted"
      />
    </>
  );
}
