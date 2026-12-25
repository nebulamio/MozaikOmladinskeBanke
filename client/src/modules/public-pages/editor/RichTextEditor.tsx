import { useEffect, useId, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import TextAlign from "@tiptap/extension-text-align";
import StarterKit from "@tiptap/starter-kit";
import { TEXT_ALIGN } from "@shared/constants/pageBlock.const";
import { textLinkSchema } from "@shared/validation/contentLink";
import { RICH_TEXT_STYLE } from "../content/RichTextView";
import { EDITOR_DOM_EVENTS } from "../../../components/form/editorDomEvents";
import { FieldErrorBox } from "./FieldErrorBox";
import { RichTextToolbar } from "./RichTextToolbar";
import { TextStyleMark } from "./textStyleMark";
import { usePageField } from "./usePageField";

// Samo ono što prima `richTextSchema`; ostalo se gubi i pri lijepljenju iz drugog programa.
const EXTENSIONS = [
  StarterKit.configure({
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    trailingNode: false,
    heading: { levels: [3] },
    link: { openOnClick: false, isAllowedUri: (uri) => textLinkSchema.safeParse(uri).success },
  }),
  TextAlign.configure({ types: ["heading", "paragraph"], alignments: Object.values(TEXT_ALIGN) }),
  TextStyleMark,
];

interface RichTextEditorProps {
  name: string;
  label: string;
  className?: string;
}

export default function RichTextEditor({ name, label, className = "" }: RichTextEditorProps) {
  const errorId = useId();
  const { field, error } = usePageField(name);
  // Editor sam drži tekst; forma daje samo početni.
  const [initialContent] = useState(field.value);
  const editor = useEditor({
    extensions: EXTENSIONS,
    content: initialContent,
    onUpdate: ({ editor: current }) => field.onChange(current.getJSON()),
    onBlur: field.onBlur,
    editorProps: {
      handleDOMEvents: EDITOR_DOM_EVENTS,
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-required": "true",
        "aria-label": label,
        "aria-invalid": String(Boolean(error)),
        ...(error && { "aria-describedby": errorId }),
        class: `min-h-24 px-3 py-2 outline-none ${RICH_TEXT_STYLE}`,
      },
    },
  });

  // Kad je tekst neispravan, čuvanje vodi fokus u njega.
  const { ref } = field;
  useEffect(() => ref({ focus: () => editor.commands.focus() }), [ref, editor]);

  return (
    <div className={className}>
      <div
        className={`rounded-field border-2 border-dashed bg-card text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand ${error ? "border-danger" : "border-field"}`}
      >
        <RichTextToolbar editor={editor} />
        <EditorContent editor={editor} />
      </div>
      <FieldErrorBox id={errorId} message={error} />
    </div>
  );
}
