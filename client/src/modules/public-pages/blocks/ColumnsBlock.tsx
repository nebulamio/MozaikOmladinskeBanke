import { COLUMN_COUNT } from "@shared/constants/pageBlock.const";
import type { BlockData } from "@shared/validation/pageBlock.schema";
import { usePageValue } from "../editor/PageContentContext";
import type { BlockViewProps } from "./blockViews";
import { BlockZone } from "./BlockZone";

export function ColumnsBlock({ name }: BlockViewProps) {
  const { columns } = usePageValue<BlockData["columns"]>(name);
  return (
    <div className={`grid gap-5 ${columns.length === COLUMN_COUNT.MAX ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
      {columns.map((_, index) => (
        // Kad se broj kolona promijeni, blokovi se premještaju, pa se kolone prave ponovo.
        <div key={`${columns.length}-${index}`} className="min-w-0">
          <BlockZone name={`${name}.columns.${index}.blocks`} isColumn />
        </div>
      ))}
    </div>
  );
}
