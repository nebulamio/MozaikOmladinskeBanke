import { useState, type ReactNode } from "react";
import { useEditorState, type Editor } from "@tiptap/react";
import { useTranslation } from "react-i18next";
import { BulletListIcon, LinkIcon, NumberListIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { RichTextLinkForm } from "./RichTextLinkForm";

/** Oblikovanje izabranog teksta. */
export function RichTextToolbar({ editor }: { editor: Editor }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const [isLinkOpen, setIsLinkOpen] = useState(false);
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      strike: current.isActive("strike"),
      heading: current.isActive("heading"),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      link: current.isActive("link"),
    }),
  });
  const run = () => editor.chain().focus();

  const buttons: { key: keyof typeof active; content: ReactNode; onClick: () => void }[] = [
    { key: "bold", content: <strong>B</strong>, onClick: () => run().toggleBold().run() },
    { key: "italic", content: <em>I</em>, onClick: () => run().toggleItalic().run() },
    { key: "underline", content: <u>U</u>, onClick: () => run().toggleUnderline().run() },
    { key: "strike", content: <s>S</s>, onClick: () => run().toggleStrike().run() },
    { key: "heading", content: "H", onClick: () => run().toggleHeading({ level: 3 }).run() },
    { key: "bulletList", content: <BulletListIcon />, onClick: () => run().toggleBulletList().run() },
    { key: "orderedList", content: <NumberListIcon />, onClick: () => run().toggleOrderedList().run() },
    { key: "link", content: <LinkIcon />, onClick: () => setIsLinkOpen(!isLinkOpen) },
  ];

  return (
    <div className="border-b border-divider p-1">
      <div
        role="group"
        aria-label={t("richText.toolbar")}
        // Klik ne uzima fokus tekstu, pa se slova otkucana odmah poslije klika ne gube.
        onMouseDown={(event) => event.preventDefault()}
        className="flex flex-wrap gap-1"
      >
        {buttons.map(({ key, content, onClick }) => (
          <button
            key={key}
            type="button"
            aria-label={t(`richText.${key}`)}
            title={t(`richText.${key}`)}
            aria-pressed={active[key]}
            aria-expanded={key === "link" ? isLinkOpen : undefined}
            onClick={onClick}
            className="inline-flex size-touch items-center justify-center rounded-field text-base text-ink hover:bg-soft aria-pressed:bg-brand-strong aria-pressed:text-on-brand md:size-control"
          >
            {content}
          </button>
        ))}
        <button
          type="button"
          onClick={() => run().unsetAllMarks().clearNodes().run()}
          className="inline-flex min-h-touch items-center rounded-field px-3 text-sm text-ink hover:bg-soft md:min-h-control"
        >
          {t("richText.clear")}
        </button>
      </div>
      {isLinkOpen && <RichTextLinkForm editor={editor} onClose={() => setIsLinkOpen(false)} />}
    </div>
  );
}
