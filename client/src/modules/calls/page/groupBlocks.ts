import { BLOCK_TYPE } from "@shared/constants/pageBlock.const";
import type { BlockOf, PageBlock } from "@shared/validation/pageBlock.schema";

/** Blok s mjestom u sadržaju stranice; po tom mjestu prikaz čita njegove podatke. */
export interface PlacedBlock {
  block: PageBlock;
  index: number;
}

/** Cjelina stranice poziva: naslov i blokovi ispod njega. */
export interface BlockSection {
  /** Id prvog bloka cjeline. */
  id: string;
  /** `null`: blokovi prije prvog naslova. */
  heading: BlockOf<typeof BLOCK_TYPE.HEADING> | null;
  body: PlacedBlock[];
}

/** Svaki vidljivi blok „Naslov“ započinje novu cjelinu; sakriveni blokovi se preskaču. */
export function groupBlocks(blocks: readonly PageBlock[]): BlockSection[] {
  const sections: BlockSection[] = [];
  blocks.forEach((block, index) => {
    if (block.isHidden) return;
    const placed = { block, index };
    const current = sections.at(-1);
    if (block.type === BLOCK_TYPE.HEADING) sections.push({ id: block.id, heading: block, body: [] });
    else if (current) current.body.push(placed);
    else sections.push({ id: block.id, heading: null, body: [placed] });
  });
  return sections;
}
