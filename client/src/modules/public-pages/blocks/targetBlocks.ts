import { createContext, useContext } from "react";
import { useFormContext } from "react-hook-form";
import { collectBlocks, type FoundBlock, type PageBlock } from "@shared/validation/pageBlock.schema";

/** Blokovi stranice na koje dugme može voditi, i s izmjenama iz otvorenih prozora. */
export const TargetBlocksContext = createContext<readonly FoundBlock[] | null>(null);

/** Blokovi stranice kakvi će biti kad se otvoreni blok sačuva. Zove se izvan forme samog bloka. */
export function useTargetBlocks(original: PageBlock): (draft: PageBlock) => FoundBlock[] {
  const inherited = useContext(TargetBlocksContext);
  const { getValues } = useFormContext();
  return (draft) => {
    const replaced = new Set(collectBlocks({ blocks: [original] }).map(({ block }) => block.id));
    const others = (inherited ?? collectBlocks(getValues())).filter(({ block }) => !replaced.has(block.id));
    return [...others, ...collectBlocks({ blocks: [draft] })];
  };
}
