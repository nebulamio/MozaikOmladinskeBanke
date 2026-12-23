import { useTranslation } from "react-i18next";
import type { BlockTone, TextAlign } from "@shared/constants/pageBlock.const";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ALIGN_STYLE, TONE_STYLE } from "../content/contentStyles";
import { useHeadingTag } from "../content/HeadingLevel";
import { EditableIcon } from "../editor/EditableIcon";
import { EditableRichText } from "../editor/EditableRichText";
import { EditableText } from "../editor/EditableText";
import { usePageValue } from "../editor/PageContentContext";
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

export function BannerBlock({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const align = usePageValue<TextAlign>(`${name}.align`);
  const tone = usePageValue<BlockTone>(`${name}.tone`);
  return (
    <div className={`flex items-center gap-3 rounded-panel border px-4 py-3 ${TONE_STYLE[tone].soft} ${ALIGN_STYLE[align].flex}`}>
      <EditableIcon name={`${name}.icon`} className="shrink-0" />
      <EditableText
        name={`${name}.text`}
        as="p"
        label={t("block.banner.name")}
        className="text-base font-semibold has-[textarea]:flex-1"
      />
    </div>
  );
}
