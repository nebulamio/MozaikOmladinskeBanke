import { useTranslation } from "react-i18next";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EditableList } from "../editor/EditableList";
import { EditableText } from "../editor/EditableText";
import { PANEL_STYLE } from "./contentStyles";

export const createStat = () => ({ value: "", label: "" });

interface StatsProps {
  /** Putanja do niza brojki. */
  name: string;
  valueClassName: string;
}

export function Stats({ name, valueClassName }: StatsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <EditableList
      name={name}
      item="stat"
      createItem={createStat}
      className="grid w-full gap-3 sm:grid-cols-[repeat(auto-fit,minmax(min(12rem,100%),1fr))]"
      itemClassName={`space-y-1 bg-card/90 p-4 ${PANEL_STYLE}`}
    >
      {(statName, index) => (
        <>
          <EditableText
            name={`${statName}.value`}
            as="p"
            label={t("field.statValue", { number: index + 1 })}
            className={`font-heading text-3xl font-bold ${valueClassName}`}
          />
          <EditableText
            name={`${statName}.label`}
            as="p"
            label={t("field.statLabel", { number: index + 1 })}
            className="text-muted"
          />
        </>
      )}
    </EditableList>
  );
}
