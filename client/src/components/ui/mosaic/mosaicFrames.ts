import type { MosaicShape } from "./mosaicShapes.const";

/** Dio jednog pomaka u kojem kockica klizi; ostatak miruje, da se pomaci ne stapaju. */
const SLIDE_SHARE = 0.92;

interface MosaicFrames {
  durationMs: number;
  /** Samo kockice koje se u rundi pomjere. */
  framesByTile: ReadonlyMap<string, Keyframe[]>;
}

/** Od spiska pomaka pravi animaciju po kockici; svi traju jednako, pa slagalica ostaje usklađena. */
export function buildMosaicFrames({ moves, restSeconds, moveSeconds }: MosaicShape, gap: string): MosaicFrames {
  const total = moves.length * moveSeconds + restSeconds * 2;
  const shiftByTile = new Map<string, [columns: number, rows: number]>();
  const framesByTile = new Map<string, Keyframe[]>();

  /** Pomak je u veličinama kockice, pa vrijedi i kad se zaglavlje suzi. */
  const frame = (seconds: number, [columns, rows]: readonly [number, number]): Keyframe => ({
    offset: seconds / total,
    transform: `translate(calc(${columns} * (100% + ${gap})), calc(${rows} * (100% + ${gap})))`,
  });

  moves.forEach(({ tile, step }, index) => {
    const start = restSeconds + index * moveSeconds;
    const from = shiftByTile.get(tile) ?? [0, 0];
    const to: [number, number] = [from[0] + step[0], from[1] + step[1]];
    const frames = framesByTile.get(tile) ?? [frame(0, from)];
    frames.push(frame(start, from), frame(start + moveSeconds * SLIDE_SHARE, to));
    shiftByTile.set(tile, to);
    framesByTile.set(tile, frames);
  });
  for (const [tile, frames] of framesByTile) frames.push(frame(total, shiftByTile.get(tile) ?? [0, 0]));

  return { durationMs: total * 1000, framesByTile };
}
