import { useTranslation } from "react-i18next";
import { BANNER_WIDTH, type TextAlign } from "@shared/constants/pageBlock.const";
import type { BlockData } from "@shared/validation/pageBlock.schema";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ALIGN_STYLE, tintStyle } from "../content/contentStyles";
import { useHeadingTag } from "../content/HeadingLevel";
import { EditableIcon } from "../editor/EditableIcon";
import { EditableRichText } from "../editor/EditableRichText";
import { EditableText } from "../editor/EditableText";
import { useIsEditing, usePageValue } from "../editor/PageContentContext";
import type { BlockViewProps } from "./blockViews";

export function HeadingBlock({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const align = usePageValue<TextAlign>(`${name}.align`);
  const tag = useHeadingTag();
  return (
    <EditableText
      name={`${name}.text`}
      as={tag}
      label={t("block.heading.name")}
      className={`font-heading text-2xl font-bold sm:text-3xl ${ALIGN_STYLE[align].text}`}
    />
  );
}

export function SubheadingBlock({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const align = usePageValue<TextAlign>(`${name}.align`);
  const tag = useHeadingTag(1);
  return (
    <EditableText
      name={`${name}.text`}
      as={tag}
      label={t("block.subheading.name")}
      className={`font-heading text-lg font-bold sm:text-xl ${ALIGN_STYLE[align].text}`}
    />
  );
}

export function TextBlock({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const align = usePageValue<TextAlign>(`${name}.align`);
  return <EditableRichText name={`${name}.body`} label={t("block.text.name")} className={ALIGN_STYLE[align].text} />;
}

/** Do ivica ekrana, bez obzira koliko je sadržaj uzak; širinu mjeri okvir u `AppLayout`. */
const FULL_BANNER_STYLE = "mx-[calc(50%-50cqw+var(--content-shift,0px))] w-[100cqw] border-y px-6 py-4";

export function BannerBlock({ name, isContained = false }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const isEditing = useIsEditing();
  const { color, width, align } = usePageValue<BlockData["banner"]>(name);
  const isFull = width === BANNER_WIDTH.FULL && !isContained;
  return (
    <div
      className={`flex items-center gap-3 ${ALIGN_STYLE[align].flex} ${isFull ? FULL_BANNER_STYLE : "rounded-panel border px-4 py-3"}`}
      style={tintStyle(color, 7, 30)}
    >
      <EditableIcon name={`${name}.icon`} className="grid shrink-0 place-items-center" />
      <EditableText
        name={`${name}.text`}
        as="p"
        label={t("field.bannerText")}
        className={`text-base font-semibold ${isEditing ? "flex-1" : ""}`}
      />
    </div>
  );
}
