const TONE_STYLE = {
  quiet: "bg-navy-soft",
  strong: "bg-brand-strong",
  brand: "bg-brand",
  accent: "bg-accent",
  orange: "bg-accent-strong",
} as const;

/** Pomak za jedno mjesto u mreži: kolona, red. */
const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const;

interface MosaicTile {
  /** Mjesto u mreži, od 1. */
  column: number;
  row: number;
  toneStyle: string;
}

interface MosaicMove {
  tile: string;
  step: readonly [column: number, row: number];
}

export interface MosaicShape {
  gridStyle: string;
  tileStyle: string;
  tiles: Readonly<Record<string, MosaicTile>>;
  /** Kao u slagalici: u prazno mjesto ulazi samo susjedna kockica, jedna po jedna. */
  moves: readonly MosaicMove[];
  /** Kockica s dugmetom za pauzu; ne smije biti među pomacima. */
  pauseTile: string;
  /** Mirovanje na početku i na kraju runde. */
  restSeconds: number;
  moveSeconds: number;
}

type TileInput = readonly [column: number, row: number, tone: keyof typeof TONE_STYLE];

/** Oznake kockica u pomacima provjerava tip, pa se ne može pomjeriti kockica koje nema. */
function defineShape<Id extends string>(
  look: Omit<MosaicShape, "tiles" | "moves" | "pauseTile"> & { pauseTile: NoInfer<Id> },
  tiles: Record<Id, TileInput>,
  moves: readonly (readonly [tile: NoInfer<Id>, direction: keyof typeof STEP])[],
): MosaicShape {
  const entries = Object.entries<TileInput>(tiles);
  return {
    ...look,
    tiles: Object.fromEntries(entries.map(([id, [column, row, tone]]) => [id, { column, row, toneStyle: TONE_STYLE[tone] }])),
    moves: moves.map(([tile, direction]) => ({ tile, step: STEP[direction] })),
  };
}

/** Okvir oko oblika `header`: širina otkriva tačno zadnje 3, zadnjih 6 ili svih 10 kolona; desni razmak je unutra, da ne odsiječe okvir fokusa na dugmetu. */
export const MOSAIC_HEADER_WINDOW_STYLE = "w-24 pr-3 @lg:w-58.5 @3xl:w-96.5";

export const MOSAIC_SHAPE = {
  /** Stepenice uz desnu ivicu zaglavlja ekrana; na uskom zaglavlju se vide samo zadnje kolone. */
  header: defineShape(
    {
      gridStyle: "grid-cols-[repeat(10,--spacing(6))] gap-1.5 @lg:grid-cols-[repeat(10,--spacing(8))]",
      tileStyle: "rounded-chip",
      pauseTile: "s",
      restSeconds: 2.4,
      moveSeconds: 0.6,
    },
    {
      a: [8, 1, "quiet"], b: [9, 1, "brand"], c: [10, 1, "accent"],
      d: [5, 2, "quiet"], e: [6, 2, "brand"], f: [7, 2, "quiet"], g: [8, 2, "orange"], h: [9, 2, "quiet"], i: [10, 2, "brand"],
      j: [1, 3, "quiet"], k: [2, 3, "brand"], l: [3, 3, "quiet"], m: [4, 3, "brand"], n: [5, 3, "accent"],
      o: [6, 3, "quiet"], p: [7, 3, "brand"], q: [8, 3, "accent"], r: [9, 3, "quiet"], s: [10, 3, "brand"],
    },
    [
      ["f", "up"], ["g", "left"], ["a", "down"], ["f", "right"],
      ["e", "up"], ["g", "left"], ["e", "right"], ["e", "down"],
      ["d", "up"], ["g", "left"], ["d", "right"], ["d", "down"],
      ["m", "up"], ["n", "left"], ["g", "down"], ["m", "right"],
    ],
  ),
  /** Krupne kockice u dnu tamne ploče na prijavi. */
  panel: defineShape(
    { gridStyle: "grid-cols-5 gap-2.5", tileStyle: "rounded-card", pauseTile: "b", restSeconds: 1.6, moveSeconds: 0.8 },
    {
      a: [4, 1, "strong"], b: [5, 1, "brand"],
      c: [2, 2, "quiet"], d: [3, 2, "strong"], e: [4, 2, "orange"], f: [5, 2, "quiet"],
      g: [1, 3, "quiet"], h: [2, 3, "strong"], i: [3, 3, "brand"], j: [4, 3, "quiet"], k: [5, 3, "strong"],
    },
    [
      ["d", "up"], ["e", "left"], ["a", "down"], ["d", "right"],
      ["e", "up"], ["c", "right"], ["e", "left"], ["e", "down"],
      ["g", "up"], ["h", "left"], ["e", "down"], ["g", "right"],
    ],
  ),
} as const satisfies Record<string, MosaicShape>;
