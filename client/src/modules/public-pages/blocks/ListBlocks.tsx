import type { CSSProperties, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { STEPS_DIRECTION, type TextAlign } from "@shared/constants/pageBlock.const";
import type { BlockData } from "@shared/validation/pageBlock.schema";
import { CheckIcon, ChevronIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { Cards } from "../content/Cards";
import { HeadingSection, useContentHeadingTag } from "../content/HeadingLevel";
import { ALIGN_STYLE, PANEL_STYLE } from "../content/contentStyles";
import { Stats } from "../content/Stats";
import { EditableList } from "../editor/EditableList";
import { EditableText } from "../editor/EditableText";
import { useIsEditing, usePageValue } from "../editor/PageContentContext";
import type { BlockViewProps } from "./blockViews";

export function BlockTitle({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const tag = useContentHeadingTag();
  return (
    <EditableText
      name={`${name}.title`}
      as={tag}
      label={t("field.blockTitle")}
      isOptional
      className="mb-4 font-heading text-xl font-bold"
    />
  );
}

/** Stavke su nivo ispod naslova bloka, ako ga blok ima. */
export function BlockItems({ name, children }: BlockViewProps & { children: ReactNode }) {
  return usePageValue<string>(`${name}.title`) === "" ? children : <HeadingSection>{children}</HeadingSection>;
}

export function CardsBlock({ name }: BlockViewProps) {
  return (
    <div>
      <BlockTitle name={name} />
      <BlockItems name={name}>
        <Cards name={`${name}.items`} />
      </BlockItems>
    </div>
  );
}

const textLook = (color: string, isBold: boolean, isItalic: boolean): CSSProperties => ({
  color,
  fontWeight: isBold ? 700 : 400,
  fontStyle: isItalic ? "italic" : "normal",
});

export function StatsBlock({ name }: BlockViewProps) {
  const data = usePageValue<BlockData["stats"]>(name);
  return (
    <div className={ALIGN_STYLE[data.align].text}>
      <BlockTitle name={name} />
      <Stats
        name={`${name}.items`}
        look={{
          box: { backgroundColor: data.background },
          value: textLook(data.valueColor, data.isValueBold, data.isValueItalic),
          label: textLook(data.labelColor, data.isLabelBold, data.isLabelItalic),
        }}
      />
    </div>
  );
}

export const createStep = () => ({ title: "", date: "", description: "" });

export function StepsBlock({ name }: BlockViewProps) {
  const { direction, align } = usePageValue<BlockData["steps"]>(name);
  const isHorizontal = direction === STEPS_DIRECTION.HORIZONTAL;
  return (
    <div className={ALIGN_STYLE[align].text}>
      <BlockTitle name={name} />
      <BlockItems name={name}>
        <EditableList
          name={`${name}.items`}
          as="ol"
          item="step"
          createItem={createStep}
          className={isHorizontal ? "grid gap-5 md:grid-cols-[repeat(auto-fit,minmax(min(12rem,100%),1fr))]" : "space-y-5"}
          itemClassName="border-l-2 border-line pl-4"
        >
          {(itemName, index) => <Step name={itemName} number={index + 1} />}
        </EditableList>
      </BlockItems>
    </div>
  );
}

function Step({ name, number }: BlockViewProps & { number: number }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const titleTag = useContentHeadingTag();
  return (
    <div className="flex gap-3">
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-strong font-bold text-on-brand"
      >
        {number}
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <EditableText
          name={`${name}.date`}
          as="p"
          label={t("field.stepDate", { number: number })}
          isOptional
          className="text-hint font-semibold text-brand-strong"
        />
        <EditableText
          name={`${name}.title`}
          as={titleTag}
          label={t("field.stepTitle", { number: number })}
          isOptional
          className="font-heading text-base font-bold"
        />
        <EditableText
          name={`${name}.description`}
          as="p"
          label={t("field.stepDescription", { number: number })}
          isOptional
          className="text-muted"
        />
      </div>
    </div>
  );
}

export const createQuestion = () => ({ question: "", answer: "" });

export function FaqBlock({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const isEditing = useIsEditing();
  return (
    <div>
      <BlockTitle name={name} />
      <EditableList
        name={`${name}.items`}
        item="question"
        createItem={createQuestion}
        requiredField="question"
        className="space-y-3"
        itemClassName={`bg-card px-4 py-3 ${PANEL_STYLE}`}
      >
        {(itemName, index) =>
          isEditing ? (
            <div className="space-y-2">
              <Question name={itemName} number={index + 1} />
              <Answer name={itemName} number={index + 1} />
            </div>
          ) : (
            <details className="group">
              <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                <Question name={itemName} number={index + 1} />
                <ChevronIcon className="size-4 shrink-0 transition-transform group-open:rotate-90" />
              </summary>
              <Answer name={itemName} number={index + 1} />
            </details>
          )
        }
      </EditableList>
      {isEditing && <p className="mt-2 text-hint text-muted">{t("field.itemHint")}</p>}
    </div>
  );
}

function Question({ name, number }: BlockViewProps & { number: number }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <EditableText name={`${name}.question`} as="span" label={t("field.question", { number })} isOptional className="font-semibold" />
  );
}

function Answer({ name, number }: BlockViewProps & { number: number }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return <EditableText name={`${name}.answer`} as="p" label={t("field.answer", { number })} isOptional className="pb-2 text-muted" />;
}

export const createChecklistItem = () => ({ text: "" });

export function ChecklistBlock({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const isEditing = useIsEditing();
  const align = usePageValue<TextAlign>(`${name}.align`);
  return (
    <div className={ALIGN_STYLE[align].text}>
      <EditableText
        name={`${name}.intro`}
        as="p"
        label={t("field.checklistIntro")}
        isOptional
        className="mb-3 text-base"
      />
      <EditableList name={`${name}.items`} item="requirement" createItem={createChecklistItem} requiredField="text" className="space-y-2">
        {(itemName, index) => (
          <div className={`flex items-start gap-3 ${ALIGN_STYLE[align].flex}`}>
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-success-soft text-success">
              <CheckIcon className="size-4" />
            </span>
            <EditableText
              name={`${itemName}.text`}
              as="p"
              label={t("field.checklistItem", { number: index + 1 })}
              isOptional
              className={`min-w-0 text-base ${isEditing ? "flex-1" : ""}`}
            />
          </div>
        )}
      </EditableList>
      {isEditing && <p className="mt-2 text-hint text-muted">{t("field.itemHint")}</p>}
    </div>
  );
}
