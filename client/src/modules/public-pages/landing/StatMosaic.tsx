import { EditableList } from "../editor/EditableList";
import { createStat } from "../content/Stats";
import { StatTexts } from "../content/StatTexts";

/** Boje polja s brojkom i kockice uz njega; redom, pa ispočetka. Na tamnom polju je okvir fokusa bijel. */
const ROW_TONES = [
  { stat: "bg-brand-strong text-on-brand [&_textarea]:outline-on-brand", tile: "bg-accent-strong" },
  { stat: "bg-navy text-on-brand [&_textarea]:outline-on-brand", tile: "bg-brand" },
  { stat: "bg-initials text-ink", tile: "bg-accent" },
] as const;

const TILE_STYLE = "min-h-36 rounded-panel motion-safe:animate-tile-drop";
const TILES_IN_ROW = 2;
const TILE_DELAY_SECONDS = 0.08;
/** Kockica je do svog početka nevidljiva, pa od trećeg reda nadalje sve padaju zajedno. */
const TILE_DELAY_MAX_SECONDS = 0.4;

const dropDelay = (tile: number) => ({ animationDelay: `${Math.min(tile * TILE_DELAY_SECONDS, TILE_DELAY_MAX_SECONDS)}s` });

/** Brojke u uvodu landinga: u svakom redu široko polje s brojkom i kockica, naizmjenično lijevo i desno. */
export function StatMosaic({ name }: { name: string }) {
  return (
    <EditableList name={name} item="stat" createItem={createStat} className="space-y-2">
      {(statName, index) => {
        const tone = ROW_TONES[index % ROW_TONES.length] ?? ROW_TONES[0];
        const isStatFirst = index % 2 === 0;
        const firstTile = index * TILES_IN_ROW;
        return (
          <div className="grid grid-cols-3 gap-2">
            <div
              className={`col-span-2 flex flex-col justify-end px-4 py-4 sm:px-5 ${TILE_STYLE} ${tone.stat} ${isStatFirst ? "" : "order-last"}`}
              style={dropDelay(isStatFirst ? firstTile : firstTile + 1)}
            >
              <StatTexts
                name={statName}
                number={index + 1}
                value={{ className: "text-3xl leading-tight font-bold tracking-tight sm:text-4xl" }}
                label={{ className: "text-base" }}
              />
            </div>
            <span
              aria-hidden="true"
              className={`${TILE_STYLE} ${tone.tile}`}
              style={dropDelay(isStatFirst ? firstTile + 1 : firstTile)}
            />
          </div>
        );
      }}
    </EditableList>
  );
}
