import { useTranslation } from "react-i18next";
import { BLOCK_TONE, CONTENT_ICON, type BlockTone } from "@shared/constants/pageBlock.const";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EditableIcon } from "../editor/EditableIcon";
import { EditableList } from "../editor/EditableList";
import { EditableText } from "../editor/EditableText";
import { SettingSelect } from "../editor/SettingSelect";
import { useIsEditing, usePageValue } from "../editor/PageContentContext";
import { useHeadingTag } from "./HeadingLevel";
import { PANEL_STYLE, TONE_STYLE } from "./contentStyles";

export const createCard = () => ({
  icon: CONTENT_ICON.STAR,
  tone: BLOCK_TONE.BLUE,
  title: "",
  subtitle: "",
  description: "",
});

interface CardsProps {
  /** Putanja do niza kartica. */
  name: string;
  isNumbered?: boolean;
}

export function Cards({ name, isNumbered = false }: CardsProps) {
  return (
    <EditableList
      name={name}
      item="card"
      createItem={createCard}
      className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(min(15rem,100%),1fr))]"
      itemClassName={`bg-card p-5 text-left text-ink ${PANEL_STYLE}`}
    >
      {(cardName, index) => <Card name={cardName} index={index} isNumbered={isNumbered} />}
    </EditableList>
  );
}

function Card({ name, index, isNumbered }: { name: string; index: number; isNumbered: boolean }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const isEditing = useIsEditing();
  const tone = usePageValue<BlockTone>(`${name}.tone`);
  const titleTag = useHeadingTag();
  const number = index + 1;
  return (
    <div className="space-y-2">
      <div className="mb-3 flex items-center justify-between">
        <EditableIcon
          name={`${name}.icon`}
          className={`grid size-12 place-items-center rounded-panel border ${TONE_STYLE[tone].soft}`}
        />
        {isNumbered && (
          <span aria-hidden="true" className="font-heading text-3xl font-bold text-brand">
            {String(number).padStart(2, "0")}
          </span>
        )}
      </div>
      <EditableText
        name={`${name}.title`}
        as={titleTag}
        label={t("field.cardTitle", { number })}
        className="font-heading text-lg font-bold"
      />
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
      {isEditing && <SettingSelect name={`${name}.tone`} setting="tone" />}
    </div>
  );
}
