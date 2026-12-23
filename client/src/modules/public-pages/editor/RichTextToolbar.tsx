import { useEffect, useRef, useState, type ReactNode } from "react";
import { useEditorState, type Editor } from "@tiptap/react";
import { AlignCenter, AlignLeft, AlignRight, Palette } from "lucide-react";
import { useTranslation } from "react-i18next";
import { TEXT_ALIGN, TEXT_SIZE } from "@shared/constants/pageBlock.const";
import { textLinkSchema } from "@shared/validation/contentLink";
import { TEXT_STYLE_MARK } from "@shared/validation/richText.schema";
import { BulletListIcon, LinkIcon, NumberListIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { COLOR_PALETTE } from "../content/contentColors.const";
import { ColorSwatches } from "./ColorSwatches";
import { RichTextLinkForm } from "./RichTextLinkForm";

const PANEL = { LINK: "link", COLOR: "color" } as const;
type Panel = (typeof PANEL)[keyof typeof PANEL];

interface RichTextToolbarProps {
  editor: Editor;
  /** Email nema podnaslove. */
  hasHeading?: boolean;
  /** Koje adrese link smije imati. */
  linkSchema?: typeof textLinkSchema;
  /** Red ispod dugmadi, npr. podaci koji se umeću u tekst. */
  children?: ReactNode;
}

/** Oblikovanje izabranog teksta. */
export function RichTextToolbar({
  editor,
  hasHeading = true,
  linkSchema = textLinkSchema,
  children,
}: RichTextToolbarProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  /** Strelica mijenja izbor odmah, pa bi povratak fokusa u tekst osobu izbacio iz liste. */
  const isSizeByKeyboard = useRef(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const { active, color, size } = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const textStyle = current.getAttributes(TEXT_STYLE_MARK);
      return {
        active: {
          bold: current.isActive("bold"),
          italic: current.isActive("italic"),
          underline: current.isActive("underline"),
          strike: current.isActive("strike"),
          heading: current.isActive("heading"),
          bulletList: current.isActive("bulletList"),
          orderedList: current.isActive("orderedList"),
          alignLeft: current.isActive({ textAlign: TEXT_ALIGN.LEFT }),
          alignCenter: current.isActive({ textAlign: TEXT_ALIGN.CENTER }),
          alignRight: current.isActive({ textAlign: TEXT_ALIGN.RIGHT }),
          color: typeof textStyle.color === "string",
          link: current.isActive("link"),
        },
        color: typeof textStyle.color === "string" ? textStyle.color : COLOR_PALETTE.text[0],
        size: typeof textStyle.size === "string" ? textStyle.size : "",
      };
    },
  });
  const run = () => editor.chain().focus();
  // Escape zatvara samo otvoren izbor, a ne prozor bloka, i kad je fokus ostao u tekstu.
  useEffect(() => {
    if (!panel) return;
    function closeOnEscape(event: KeyboardEvent): void {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setPanel(null);
      editor.commands.focus();
    }
    window.addEventListener("keydown", closeOnEscape, { capture: true });
    return () => window.removeEventListener("keydown", closeOnEscape, { capture: true });
  }, [panel, editor]);

  const togglePanel = (next: Panel) => setPanel(panel === next ? null : next);

  const buttons: { key: keyof typeof active; content: ReactNode; onClick: () => void; panel?: Panel }[] = [
    { key: "bold", content: <strong>B</strong>, onClick: () => run().toggleBold().run() },
    { key: "italic", content: <em>I</em>, onClick: () => run().toggleItalic().run() },
    { key: "underline", content: <u>U</u>, onClick: () => run().toggleUnderline().run() },
    { key: "strike", content: <s>S</s>, onClick: () => run().toggleStrike().run() },
    { key: "heading", content: "H", onClick: () => run().toggleHeading({ level: 3 }).run() },
    { key: "bulletList", content: <BulletListIcon />, onClick: () => run().toggleBulletList().run() },
    { key: "orderedList", content: <NumberListIcon />, onClick: () => run().toggleOrderedList().run() },
    { key: "alignLeft", content: <AlignLeft />, onClick: () => run().toggleTextAlign(TEXT_ALIGN.LEFT).run() },
    { key: "alignCenter", content: <AlignCenter />, onClick: () => run().toggleTextAlign(TEXT_ALIGN.CENTER).run() },
    { key: "alignRight", content: <AlignRight />, onClick: () => run().toggleTextAlign(TEXT_ALIGN.RIGHT).run() },
    { key: "color", content: <Palette />, onClick: () => togglePanel(PANEL.COLOR), panel: PANEL.COLOR },
    { key: "link", content: <LinkIcon />, onClick: () => togglePanel(PANEL.LINK), panel: PANEL.LINK },
  ];

  const shownButtons = hasHeading ? buttons : buttons.filter(({ key }) => key !== "heading");

  return (
    <div className="border-b border-divider p-1">
      <div
        role="group"
        aria-label={t("richText.toolbar")}
        // Klik na dugme ne uzima fokus tekstu, pa se slova otkucana odmah poslije klika ne gube.
        onMouseDown={(event) => {
          if (event.target instanceof Element && event.target.closest("button")) event.preventDefault();
        }}
        className="flex flex-wrap gap-1"
      >
        {shownButtons.map(({ key, content, onClick, panel: opens }) => (
          <button
            key={key}
            type="button"
            aria-label={t(`richText.${key}`)}
            title={t(`richText.${key}`)}
            aria-pressed={active[key]}
            aria-expanded={opens && panel === opens}
            onClick={onClick}
            className="inline-flex size-touch items-center justify-center rounded-field text-base text-ink hover:bg-soft aria-pressed:bg-brand-strong aria-pressed:text-on-brand md:size-control [&>svg]:size-5"
          >
            {content}
          </button>
        ))}
        <select
          aria-label={t("richText.size")}
          title={t("richText.size")}
          value={size}
          onPointerDown={() => (isSizeByKeyboard.current = false)}
          onKeyDown={() => (isSizeByKeyboard.current = true)}
          onChange={(event) => {
            const chain = isSizeByKeyboard.current ? editor.chain() : run();
            chain.setMark(TEXT_STYLE_MARK, { size: event.target.value || null }).run();
          }}
          className="min-h-touch rounded-field border border-field bg-card px-2 text-base text-ink sm:text-sm md:min-h-control"
        >
          <option value="">{t("richText.sizeNormal")}</option>
          {Object.values(TEXT_SIZE).map((value) => (
            <option key={value} value={value}>
              {t(`option.${value}`)}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => run().unsetAllMarks().unsetTextAlign().clearNodes().run()}
          className="inline-flex min-h-touch items-center rounded-field px-3 text-sm text-ink hover:bg-soft md:min-h-control"
        >
          {t("richText.clear")}
        </button>
      </div>
      {panel === PANEL.LINK && <RichTextLinkForm editor={editor} linkSchema={linkSchema} onClose={() => setPanel(null)} />}
      {panel === PANEL.COLOR && (
        <div className="p-2">
          <ColorSwatches
            palette="text"
            value={color}
            onPick={(next) => {
              run().setMark(TEXT_STYLE_MARK, { color: next }).run();
              setPanel(null);
            }}
            // Bez vraćanja fokusa u tekst, jer bi se birač zatvorio dok osoba bira.
            onPickCustom={(next) => editor.chain().setMark(TEXT_STYLE_MARK, { color: next }).run()}
          />
        </div>
      )}
      {children}
    </div>
  );
}
