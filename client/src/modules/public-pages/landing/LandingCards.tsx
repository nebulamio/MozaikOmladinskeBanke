import type { PageCard } from "@shared/validation/pageBlock.schema";
import { CardIconSettings } from "../content/CardIconSettings";
import { CardDetails, CardTitle } from "../content/CardTexts";
import { createCard } from "../content/createCard";
import { EditableIcon } from "../editor/EditableIcon";
import { EditableList } from "../editor/EditableList";
import { useIsEditing, usePageValue } from "../editor/PageContentContext";
import { SettingColor } from "../editor/SettingColor";

const GRID_STYLE = "grid sm:grid-cols-[repeat(auto-fit,minmax(min(18rem,100%),1fr))]";

interface CardsStyle {
  list: string;
  item: string;
  /** Raspored ikone, odnosno broja, i teksta u kartici. */
  card: string;
  title: string;
  isNumbered?: boolean;
}

const LOOK = {
  /** Redovi s linijom između, ikona lijevo. */
  rows: {
    list: "divide-y divide-divider",
    item: "py-5 first:pt-0 last:pb-0",
    card: "flex items-start gap-4",
    title: "text-lg leading-snug font-semibold",
  },
  /** Bijele kartice s rednim brojem; ikona, ako je izabrana, stoji desno od broja. */
  numbered: {
    list: `${GRID_STYLE} gap-4`,
    item: "rounded-panel border border-divider bg-card p-5 sm:p-7",
    card: "space-y-8",
    title: "text-xl leading-snug font-semibold tracking-tight",
    isNumbered: true,
  },
  /** Kolone s tamnom linijom iznad. */
  columns: {
    list: `${GRID_STYLE} gap-x-10 gap-y-8`,
    item: "border-t-2 border-navy pt-6",
    card: "space-y-4",
    title: "text-lg leading-snug font-semibold",
  },
} as const satisfies Record<string, CardsStyle>;
export type LandingCardsLook = keyof typeof LOOK;

/** Podloge rednog broja; redom, pa ispočetka. */
const NUMBER_TONES = ["bg-accent-strong text-ink", "bg-brand-strong text-on-brand", "bg-navy text-on-brand"] as const;

interface LandingCardsProps {
  /** Putanja do niza kartica. */
  name: string;
  look: LandingCardsLook;
}

/** Kartice u cjelinama landinga. Oblik i mjesto ikone određuje izgled cjeline, pa se bira samo njena boja. */
export function LandingCards({ name, look }: LandingCardsProps) {
  const style: CardsStyle = LOOK[look];
  return (
    <EditableList name={name} item="card" createItem={createCard} className={style.list} itemClassName={style.item}>
      {(cardName, index) => <LandingCard name={cardName} index={index} style={style} />}
    </EditableList>
  );
}

function LandingCard({ name, index, style }: { name: string; index: number; style: CardsStyle }) {
  const isEditing = useIsEditing();
  const { icon, iconColor } = usePageValue<PageCard>(name);
  const number = index + 1;
  const iconMark = (icon !== "" || isEditing) && (
    <EditableIcon name={`${name}.icon`} className="grid shrink-0 place-items-center" style={{ color: iconColor }} />
  );
  return (
    <div className={style.card}>
      {style.isNumbered ? (
        <div className="flex items-center justify-between gap-3">
          <span
            aria-hidden="true"
            className={`grid size-11 place-items-center rounded-field text-lg font-bold ${NUMBER_TONES[index % NUMBER_TONES.length]}`}
          >
            {number}
          </span>
          {iconMark}
        </div>
      ) : (
        iconMark && <div className="flex shrink-0">{iconMark}</div>
      )}
      <div className="min-w-0 flex-1 space-y-2">
        <CardTitle name={name} number={number} className={style.title} />
        <CardDetails name={name} number={number} />
        {isEditing && (
          <CardIconSettings number={number}>
            <SettingColor name={`${name}.iconColor`} setting="iconColor" />
          </CardIconSettings>
        )}
      </div>
    </div>
  );
}
