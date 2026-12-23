import { lazy, Suspense } from "react";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import { LoadingState } from "../../../components/ui/LoadingState";
import { useIsEditing, usePageValue } from "../editor/PageContentContext";
import { BLOCK_VIEW, SPACING_STYLE } from "./blockViews";

const BlockZoneEditor = lazy(() => import("./BlockZoneEditor"));

export interface BlockZoneProps {
  /** Putanja do niza blokova. */
  name: string;
  /** U koloni se ne mogu dodati nove kolone. */
  isColumn?: boolean;
}

/** Mjesto na stranici gdje osoba koja uređuje dodaje blokove. */
export function BlockZone(props: BlockZoneProps) {
  return useIsEditing() ? (
    <Suspense fallback={<LoadingState />}>
      <BlockZoneEditor {...props} />
    </Suspense>
  ) : (
    <BlockZoneView {...props} />
  );
}

function BlockZoneView({ name, isColumn }: BlockZoneProps) {
  const blocks = usePageValue<PageBlock[]>(name);
  if (blocks.every(({ isHidden }) => isHidden)) return null;
  return (
    <div className="w-full space-y-4 text-left">
      {blocks.map(({ id, type, spacing, isHidden }, index) => {
        if (isHidden) return null;
        const View = BLOCK_VIEW[type];
        return (
          <div key={id} id={id} className={SPACING_STYLE[spacing]}>
            <View name={`${name}.${index}.data`} isContained={isColumn} />
          </div>
        );
      })}
    </div>
  );
}
