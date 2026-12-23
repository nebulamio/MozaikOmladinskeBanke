import { useTranslation } from "react-i18next";
import type { BlockData } from "@shared/validation/pageBlock.schema";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ContentLink } from "../content/ContentLink";
import { ALIGN_STYLE } from "../content/contentStyles";
import { EditorInput } from "../editor/EditorInput";
import { EDITOR_BOX_STYLE } from "../editor/editorStyles";
import { useIsEditing, usePageValue } from "../editor/PageContentContext";
import type { BlockViewProps } from "./blockViews";
import { ButtonTargetFields } from "./ButtonTargetFields";

export function ButtonBlock({ name }: BlockViewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const isEditing = useIsEditing();
  const { label, link, variant, isFullWidth, align } = usePageValue<BlockData["button"]>(name);
  const className = `${BUTTON_STYLE[variant]} px-6 text-base ${isFullWidth ? "w-full" : ""}`;
  return (
    <div className="space-y-3">
      <div className={`flex ${ALIGN_STYLE[align].flex}`}>
        {isEditing ? (
          <span className={className}>{label || t("block.button.name")}</span>
        ) : (
          <ContentLink link={link} className={className}>
            {label}
          </ContentLink>
        )}
      </div>
      {isEditing && (
        <div className={`grid gap-3 sm:grid-cols-2 ${EDITOR_BOX_STYLE}`}>
          <EditorInput name={`${name}.label`} label={t("field.buttonLabel")} />
          <ButtonTargetFields name={`${name}.link`} />
        </div>
      )}
    </div>
  );
}
