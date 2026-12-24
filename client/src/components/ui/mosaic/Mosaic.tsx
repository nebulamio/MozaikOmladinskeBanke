import { useRef } from "react";
import { useMosaicPause } from "./MosaicMotionContext";
import { MosaicPauseButton } from "./MosaicPauseButton";
import { MOSAIC_SHAPE, type MosaicShape } from "./mosaicShapes.const";
import { useMosaicMotion } from "./useMosaicMotion";

/** Kockice padaju zdesna nalijevo i odozdo prema gore, svaka malo poslije prethodne. */
const COLUMN_DELAY_SECONDS = 0.045;
const ROW_DELAY_SECONDS = 0.09;

/** Mozaik od kockica: ukras bez teksta, osim dugmeta koje zaustavlja kretanje. */
export function Mosaic({ shape: name, className = "" }: { shape: keyof typeof MOSAIC_SHAPE; className?: string }) {
  const shape: MosaicShape = MOSAIC_SHAPE[name];
  const root = useRef<HTMLDivElement>(null);
  const { isPaused } = useMosaicPause();
  useMosaicMotion(root, shape, isPaused);

  const tiles = Object.entries(shape.tiles);
  const lastColumn = Math.max(...tiles.map(([, { column }]) => column));
  const lastRow = Math.max(...tiles.map(([, { row }]) => row));

  return (
    <div ref={root} className={`grid ${shape.gridStyle} ${className}`}>
      {tiles.map(([id, { column, row, toneStyle }]) => (
        <span
          key={id}
          className="relative motion-safe:animate-tile-drop"
          style={{
            gridColumn: column,
            gridRow: row,
            animationDelay: `${(lastColumn - column) * COLUMN_DELAY_SECONDS + (lastRow - row) * ROW_DELAY_SECONDS}s`,
          }}
        >
          <span data-tile={id} className={`block aspect-square ${shape.tileStyle} ${toneStyle}`} />
          {id === shape.pauseTile && <MosaicPauseButton tileStyle={shape.tileStyle} />}
        </span>
      ))}
    </div>
  );
}
