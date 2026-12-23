import { useId, useState } from "react";
import type { Editor } from "@tiptap/react";
import { useTranslation } from "react-i18next";
import { textLinkSchema } from "@shared/validation/contentLink";
import { FieldErrorBox } from "./FieldErrorBox";
import { Field } from "../../../components/form/Field";
import { TextInput } from "../../../components/form/TextInput";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { getFieldErrorMessage } from "../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

/** Link za izabrani tekst; bez izbora se na mjesto kursora upisuje sama adresa. */
export function RichTextLinkForm({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const current: unknown = editor.getAttributes("link").href;
  const hasLink = typeof current === "string";
  const [link, setLink] = useState(hasLink ? current : "");
  const errorId = useId();
  const [error, setError] = useState<string>();

  function apply(): void {
    const parsed = textLinkSchema.safeParse(link);
    if (!parsed.success) return setError(getFieldErrorMessage(parsed.error.issues[0]?.message));
    const href = parsed.data;
    const chain = editor.chain().focus();
    if (editor.state.selection.empty && !hasLink) {
      chain.insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run();
    } else {
      chain.extendMarkRange("link").setLink({ href }).run();
    }
    onClose();
  }

  return (
    <div
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        editor.commands.focus();
        onClose();
      }}
      className="flex flex-wrap items-end gap-2 p-2"
    >
      <Field label={t("richText.linkAddress")} className="min-w-48 flex-1">
        {(control) => (
          <TextInput
            {...control}
            aria-invalid={Boolean(error)}
            aria-describedby={error && errorId}
            autoFocus
            value={link}
            onChange={(event) => setLink(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              // Enter ovdje ne smije sačuvati cijelu stranicu.
              event.preventDefault();
              apply();
            }}
          />
        )}
      </Field>
      <button type="button" onClick={apply} className={BUTTON_STYLE.primary}>
        {t("richText.linkApply")}
      </button>
      {hasLink && (
        <button
          type="button"
          onClick={() => {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            onClose();
          }}
          className={BUTTON_STYLE.secondary}
        >
          {t("richText.linkRemove")}
        </button>
      )}
      <div className="w-full">
        <FieldErrorBox id={errorId} message={error} isLive />
      </div>
    </div>
  );
}
