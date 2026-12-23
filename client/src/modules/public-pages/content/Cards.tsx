import { useTranslation } from "react-i18next";
import { ICON_POSITION, ICON_SHAPE } from "@shared/constants/pageBlock.const";
import type { PageCard } from "@shared/validation/pageBlock.schema";
import { ChevronIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EditableIcon } from "../editor/EditableIcon";
import { EditableList } from "../editor/EditableList";
import { EditableText } from "../editor/EditableText";
import { SettingColor } from "../editor/SettingColor";
import { SettingSelect } from "../editor/SettingSelect";
import { useIsEditing, usePageValue } from "../editor/PageContentContext";
import { createCard } from "./createCard";
import { useContentHeadingTag } from "./HeadingLevel";
import { PANEL_STYLE, tintStyle } from "./contentStyles";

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
  const { icon, iconShape, iconColor, iconPosition } = usePageValue<PageCard>(name);
  const titleTag = useContentHeadingTag();
  const number = index + 1;
  const isInline = iconPosition === ICON_POSITION.INLINE;
  const isCentered = iconPosition === ICON_POSITION.TOP_CENTER;
  const hasIcon = icon !== "" || isEditing;
  const iconBox = hasIcon && (
    <EditableIcon
      name={`${name}.icon`}
      className={`grid size-12 shrink-0 place-items-center border ${iconShape === ICON_SHAPE.CIRCLE ? "rounded-full" : "rounded-panel"}`}
      style={tintStyle(iconColor, 10, 22)}
    />
  );
  return (
    <div className={`space-y-2 ${isCentered ? "text-center" : ""}`}>
      {(isNumbered || (hasIcon && !isInline)) && (
        <div className={`mb-3 flex items-center gap-3 ${isCentered ? "justify-center" : "justify-between"}`}>
          {!isInline && iconBox}
          {isNumbered && (
            <span aria-hidden="true" className="ml-auto font-heading text-3xl font-bold text-brand">
              {String(number).padStart(2, "0")}
            </span>
          )}
        </div>
      )}
      <div className="flex items-center gap-3">
        {isInline && iconBox}
        <EditableText
          name={`${name}.title`}
          as={titleTag}
          label={t("field.cardTitle", { number })}
          isOptional
          className="min-w-0 flex-1 font-heading text-lg font-bold"
        />
      </div>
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
      {isEditing && (
        <details className="group text-left">
          <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
            {t("setting.iconLook", { number })}
            <ChevronIcon className="size-4 shrink-0 transition-transform group-open:rotate-90" />
          </summary>
          <div className="space-y-3">
            <SettingSelect name={`${name}.iconShape`} setting="iconShape" />
            <SettingSelect name={`${name}.iconPosition`} setting="iconPosition" />
            <SettingColor name={`${name}.iconColor`} setting="iconColor" />
          </div>
        </details>
      )}
    </div>
  );
}
