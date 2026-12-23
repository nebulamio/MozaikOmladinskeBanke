import { useTranslation } from "react-i18next";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ContentLink } from "../content/ContentLink";
import { EditorInput } from "./EditorInput";
import { EDITOR_BOX_STYLE } from "./editorStyles";
import { useIsEditing, usePageValue } from "./PageContentContext";

interface EditableButtonProps {
  /** Putanja do `{ label, link }`. */
  name: string;
  className: string;
}

/** Dugme s linkom; u uređivanju su na njegovom mjestu polja za tekst i link. */
export function EditableButton(props: EditableButtonProps) {
  return useIsEditing() ? <ButtonEditor name={props.name} /> : <ButtonView {...props} />;
}

function ButtonView({ name, className }: EditableButtonProps) {
  const { label, link } = usePageValue<{ label: string; link: string }>(name);
  return (
    <ContentLink link={link} className={className}>
      {label}
    </ContentLink>
  );
}

function ButtonEditor({ name }: { name: string }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <div className={`grid max-w-page gap-3 sm:grid-cols-2 ${EDITOR_BOX_STYLE}`}>
      <EditorInput name={`${name}.label`} label={t("field.buttonLabel")} />
      <EditorInput name={`${name}.link`} label={t("field.buttonLink")} />
    </div>
  );
}
