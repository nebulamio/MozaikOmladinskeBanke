import { useEffect, useId, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import type { ControllerRenderProps } from "react-hook-form";
import { useTranslation } from "react-i18next";
import type { NotificationVariable } from "@shared/constants/notification.const";
import { emailLinkSchema } from "@shared/validation/contentLink";
import type { TemplateTextInput } from "@shared/validation/notification.schema";
import { EDITOR_DOM_EVENTS } from "../../../components/form/editorDomEvents";
import { FieldError, RequiredLabel } from "../../../components/form/FieldLabel";
import { PlusIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { RichTextToolbar } from "../../public-pages/editor/RichTextToolbar";
import { templateExtensions, VARIABLE_NODE } from "./templateExtensions";
import { cleanPastedHtml, fromEditorHtml, toEditorHtml } from "./templateHtml";

interface TemplateBodyEditorProps {
  field: ControllerRenderProps<TemplateTextInput, "bodyHtml">;
  /** Tekst od kojeg editor kreće. */
  initialHtml: string;
  label: string;
  error: string | undefined;
  /** Podaci koje sistem upisuje pri slanju. */
  variables: readonly NotificationVariable[];
}

/** Tekst emaila; dok ga osoba ne promijeni, u formi ostaje tačno sačuvani HTML. */
export default function TemplateBodyEditor({ field, initialHtml, label, error, variables }: TemplateBodyEditorProps) {
  const { t } = useTranslation(I18N_NAMESPACE.NOTIFICATIONS);
  const labelId = useId();
  const errorId = useId();
  const [extensions] = useState(() =>
    templateExtensions((key) => {
      const variable = variables.find((name) => name === key);
      return variable ? t(`variable.${variable}`) : key;
    }),
  );
  const [initialContent] = useState(() => toEditorHtml(initialHtml));
  const editor = useEditor({
    extensions,
    content: initialContent,
    onUpdate: ({ editor: current }) => field.onChange(fromEditorHtml(current.getHTML())),
    onBlur: field.onBlur,
    editorProps: {
      handleDOMEvents: EDITOR_DOM_EVENTS,
      transformPastedHTML: cleanPastedHtml,
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-required": "true",
        "aria-labelledby": labelId,
        "aria-invalid": String(Boolean(error)),
        ...(error && { "aria-describedby": errorId }),
        class: "min-h-60 px-4 py-3 text-base wrap-anywhere outline-none [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_ul]:list-disc [&_ul]:pl-6",
      },
    },
  });

  // Kad je tekst neispravan, čuvanje vodi fokus u njega.
  const { ref } = field;
  useEffect(() => ref({ focus: () => editor.commands.focus() }), [ref, editor]);

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span id={labelId} onClick={() => editor.commands.focus()} className="font-semibold">
        <RequiredLabel>{label}</RequiredLabel>
      </span>
      <div
        className={`min-w-0 rounded-field border bg-card focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand ${error ? "border-danger" : "border-field"}`}
      >
        <RichTextToolbar editor={editor} hasHeading={false} linkSchema={emailLinkSchema}>
          <div role="group" aria-label={t("template.insert")} className="flex flex-wrap items-center gap-1 px-1">
            <span aria-hidden="true" className="text-hint text-muted">
              {t("template.insert")}
            </span>
            {variables.map((variable) => (
              <button
                key={variable}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => editor.chain().focus().insertContent({ type: VARIABLE_NODE, attrs: { key: variable } }).run()}
                className="inline-flex min-h-touch items-center gap-1 rounded-field px-2 text-sm font-semibold text-brand-strong hover:bg-soft md:min-h-control"
              >
                <PlusIcon className="size-4" />
                {t(`variable.${variable}`)}
              </button>
            ))}
          </div>
        </RichTextToolbar>
        <EditorContent editor={editor} />
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}
