import { Fragment, lazy, Suspense, type ReactNode } from "react";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import { LoadingState } from "../../../components/ui/LoadingState";
import { useIsEditing, usePageValue } from "../editor/PageContentContext";
import { BLOCK_VIEW, SPACING_STYLE } from "./blockViews";

const BlockZoneEditor = lazy(() => import("./BlockZoneEditor"));

/** Dio stranice koji se ne uređuje, a stoji među blokovima. */
export interface BlockZoneInset {
  /** Stoji ispod ovog bloka; kad bloka nema ili je sakriven, i tokom uređivanja, ispod svih blokova. */
  afterBlockId: string;
  content: ReactNode;
}

export interface BlockZoneProps {
  /** Putanja do niza blokova. */
  name: string;
  /** U koloni se ne mogu dodati nove kolone. */
  isColumn?: boolean;
  inset?: BlockZoneInset;
}

/** Mjesto na stranici gdje osoba koja uređuje dodaje blokove. */
export function BlockZone(props: BlockZoneProps) {
  return useIsEditing() ? (
    <Suspense fallback={<LoadingState />}>
      <BlockZoneEditor {...props} />
      {props.inset?.content}
    </Suspense>
  ) : (
    <BlockZoneView {...props} />
  );
}

function BlockZoneView({ name, isColumn, inset }: BlockZoneProps) {
  const blocks = usePageValue<PageBlock[]>(name);
  const hasInsetBlock = blocks.some(({ id, isHidden }) => id === inset?.afterBlockId && !isHidden);
  if (!inset && blocks.every(({ isHidden }) => isHidden)) return null;
  return (
    <div className="w-full space-y-4 text-left">
      {blocks.map(({ id, type, spacing, isHidden }, index) => {
        if (isHidden) return null;
        const View = BLOCK_VIEW[type];
        return (
          <Fragment key={id}>
            <div id={id} className={SPACING_STYLE[spacing]}>
              <View name={`${name}.${index}.data`} isContained={isColumn} />
            </div>
            {id === inset?.afterBlockId && inset.content}
          </Fragment>
        );
      })}
      {!hasInsetBlock && inset?.content}
    </div>
  );
}
