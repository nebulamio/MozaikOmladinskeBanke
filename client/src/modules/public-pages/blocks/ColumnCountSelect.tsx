import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { COLUMN_COUNT } from "@shared/constants/pageBlock.const";
import type { BlockData } from "@shared/validation/pageBlock.schema";
import { Field } from "../../../components/form/Field";
import { INPUT_STYLE } from "../../../components/form/inputStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { usePageValue } from "../editor/PageContentContext";

const COUNTS = Array.from({ length: COLUMN_COUNT.MAX - COLUMN_COUNT.MIN + 1 }, (_, index) => COLUMN_COUNT.MIN + index);

type Columns = BlockData["columns"]["columns"];

/** Kad kolona nestane, njeni blokovi prelaze u zadnju koja ostaje. */
function resize(columns: Columns, count: number): Columns {
  return Array.from({ length: count }, (_, index) => ({
    blocks: (index === count - 1 ? columns.slice(index) : columns.slice(index, index + 1)).flatMap(({ blocks }) => blocks),
  }));
}

export function ColumnCountSelect({ name }: { name: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { setValue } = useFormContext();
  const columns = usePageValue<Columns>(name);
  return (
    <Field label={t("setting.columnCount")} isRequired={false} className="text-left text-sm">
      {(control) => (
        <select
          {...control}
          value={columns.length}
          onChange={(event) => setValue(name, resize(columns, Number(event.target.value)), { shouldDirty: true })}
          className={INPUT_STYLE}
        >
          {COUNTS.map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
