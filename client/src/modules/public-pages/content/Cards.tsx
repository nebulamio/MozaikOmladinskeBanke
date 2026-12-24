import { ICON_POSITION, ICON_SHAPE } from "@shared/constants/pageBlock.const";
import type { PageCard } from "@shared/validation/pageBlock.schema";
import { EditableIcon } from "../editor/EditableIcon";
import { EditableList } from "../editor/EditableList";
import { SettingColor } from "../editor/SettingColor";
import { SettingSelect } from "../editor/SettingSelect";
import { useIsEditing, usePageValue } from "../editor/PageContentContext";
import { CardIconSettings } from "./CardIconSettings";
import { CardDetails, CardTitle } from "./CardTexts";
import { createCard } from "./createCard";
import { PANEL_STYLE, tintStyle } from "./contentStyles";

/** Kartice u bloku. `name` je putanja do njihovog niza. */
export function Cards({ name }: { name: string }) {
  return (
    <EditableList
      name={name}
      item="card"
      createItem={createCard}
      className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(min(15rem,100%),1fr))]"
      itemClassName={`bg-card p-5 text-left text-ink ${PANEL_STYLE}`}
    >
      {(cardName, index) => <Card name={cardName} number={index + 1} />}
    </EditableList>
  );
}

function Card({ name, number }: { name: string; number: number }) {
  const isEditing = useIsEditing();
  const { icon, iconShape, iconColor, iconPosition } = usePageValue<PageCard>(name);
  const isInline = iconPosition === ICON_POSITION.INLINE;
  const isCentered = iconPosition === ICON_POSITION.TOP_CENTER;
  const iconBox = (icon !== "" || isEditing) && (
    <EditableIcon
      name={`${name}.icon`}
      className={`grid size-12 shrink-0 place-items-center border ${iconShape === ICON_SHAPE.CIRCLE ? "rounded-full" : "rounded-panel"}`}
      style={tintStyle(iconColor, 10, 22)}
    />
  );
  return (
    <div className={`space-y-2 ${isCentered ? "text-center" : ""}`}>
      {iconBox && !isInline && <div className={`mb-3 flex ${isCentered ? "justify-center" : ""}`}>{iconBox}</div>}
      <div className="flex items-center gap-3">
        {isInline && iconBox}
        <CardTitle name={name} number={number} className="min-w-0 flex-1 text-lg font-bold" />
      </div>
      <CardDetails name={name} number={number} />
      {isEditing && (
        <CardIconSettings number={number}>
          <SettingSelect name={`${name}.iconShape`} setting="iconShape" />
          <SettingSelect name={`${name}.iconPosition`} setting="iconPosition" />
          <SettingColor name={`${name}.iconColor`} setting="iconColor" />
        </CardIconSettings>
      )}
    </div>
  );
}
