import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { BLOCK_TYPE } from "@shared/constants/pageBlock.const";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { linkedBlockId } from "@shared/validation/contentLink";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import { plainText } from "@shared/validation/richText.schema";
import { Field } from "../../../components/form/Field";
import { INPUT_STYLE } from "../../../components/form/inputStyles";
import { getErrorMessage } from "../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EditorInput } from "../editor/EditorInput";
import { usePageValue } from "../editor/PageContentContext";
import { usePageField } from "../editor/usePageField";
import { TargetBlocksContext } from "./targetBlocks";

const PREVIEW_LENGTH = 40;

/** Gdje dugme vodi: na adresu ili na drugi blok iste stranice. */
export function ButtonTargetFields({ name }: { name: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { field, error } = usePageField(name);
  const target = linkedBlockId(field.value);
  const ownId = usePageValue<string>("block.id");
  const targets = (useContext(TargetBlocksContext) ?? []).filter(({ block, isHidden }) => !isHidden && block.id !== ownId);
  const isTargetMissing = target !== null && !targets.some(({ block }) => block.id === target);

  return (
    <>
      {target === null && <EditorInput name={name} label={t("field.buttonLink")} />}
      <Field
        label={t("field.buttonTarget")}
        isRequired={false}
        error={isTargetMissing ? getErrorMessage(ErrorKey.VALIDATION.LINK_TARGET_MISSING) : target === null ? undefined : error}
        className={target === null ? "sm:col-start-2" : ""}
      >
        {(control) => (
          <select
            {...control}
            ref={target === null ? undefined : field.ref}
            value={target ?? ""}
            onChange={({ target: { value } }) => field.onChange(value === "" ? "" : `#${value}`)}
            className={INPUT_STYLE}
          >
            <option value="">{t("field.buttonTargetNone")}</option>
            {/* Bez nje bi izgledalo da ništa nije izabrano, a „Bez izbora“ se ne bi moglo izabrati. */}
            {isTargetMissing && <option value={target} disabled />}
            {targets.map(({ block }) => (
              <option key={block.id} value={block.id}>
                {[t(`block.${block.type}.name`), previewText(block)].filter(Boolean).join(": ")}
              </option>
            ))}
          </select>
        )}
      </Field>
    </>
  );
}

/** Početak teksta bloka, da se razlikuju blokovi iste vrste. */
function previewText({ type, data }: PageBlock): string {
  switch (type) {
    case BLOCK_TYPE.HEADING:
    case BLOCK_TYPE.SUBHEADING:
    case BLOCK_TYPE.BANNER:
      return data.text.slice(0, PREVIEW_LENGTH);
    case BLOCK_TYPE.TEXT:
      return plainText(data.body.content).slice(0, PREVIEW_LENGTH);
    case BLOCK_TYPE.TESTIMONIAL:
      return data.quote.slice(0, PREVIEW_LENGTH);
    case BLOCK_TYPE.IMAGE:
      return data.alt.slice(0, PREVIEW_LENGTH);
    case BLOCK_TYPE.CHECKLIST:
      return data.intro.slice(0, PREVIEW_LENGTH);
    case BLOCK_TYPE.BUTTON:
      return data.label;
    case BLOCK_TYPE.COLUMNS:
      return "";
    default:
      return data.title.slice(0, PREVIEW_LENGTH);
  }
}
