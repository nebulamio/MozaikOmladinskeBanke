import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { BlockType } from "@shared/constants/pageBlock.const";
import { ICON_BUTTON_STYLE, TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { ArrowDownIcon, ArrowUpIcon, EyeIcon, EyeOffIcon, TrashIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { usePageValue } from "../editor/PageContentContext";
import { usePageField } from "../editor/usePageField";
import { BlockSettings } from "./BlockSettings";
import { BLOCK_VIEW } from "./blockViews";

interface BlockEditorProps {
  /** Putanja cijelog bloka. */
  name: string;
  index: number;
  count: number;
  /** Blok je upravo dodan. */
  isNew: boolean;
  onMove: (to: number, label: string) => void;
  onDelete: () => void;
}

/** Jedan blok u uređivanju: traka s radnjama, sadržaj koji se mijenja na mjestu i postavke izgleda. */
export function BlockEditor({ name, index, count, isNew, onMove, onDelete }: BlockEditorProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const type = usePageValue<BlockType>(`${name}.type`);
  const { field: hidden } = usePageField(`${name}.isHidden`);
  const isHidden: boolean = hidden.value;
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const settingsId = useId();
  const content = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLParagraphElement>(null);
  const moveButton = useRef<HTMLButtonElement | null>(null);
  const label = t(`block.${type}.name`);
  const position = { block: label, number: index + 1 };
  const View = BLOCK_VIEW[type];

  // Novi blok je odmah spreman za pisanje; bez polja za tekst fokus dobija naziv bloka.
  useEffect(() => {
    if (!isNew) return;
    const field = content.current?.querySelector<HTMLElement>("textarea, input:not([type=file]):not([type=checkbox])");
    (field ?? heading.current)?.focus();
  }, [isNew]);

  // Pomjeranje u DOM-u skida fokus s dugmeta.
  useLayoutEffect(() => {
    moveButton.current?.focus();
    moveButton.current = null;
  }, [index]);

  function move(button: HTMLButtonElement, to: number): void {
    if (to < 0 || to >= count) return;
    moveButton.current = button;
    onMove(to, label);
  }

  return (
    <section aria-label={t("zone.block", position)} className={`rounded-panel border bg-canvas ${isHidden ? "border-dashed border-field" : "border-divider"}`}>
      <div className="flex flex-wrap items-center gap-1 border-b border-divider px-3 py-1">
        <p ref={heading} tabIndex={-1} className="mr-auto rounded-field text-sm font-semibold focus:outline-2 focus:outline-offset-2 focus:outline-brand">
          {label}
          {isHidden && <span className="font-normal text-muted"> · {t("zone.hidden")}</span>}
        </p>
        <button
          type="button"
          aria-expanded={isSettingsOpen}
          aria-controls={isSettingsOpen ? settingsId : undefined}
          onClick={() => setIsSettingsOpen(!isSettingsOpen)}
          className={`${TEXT_LINK_STYLE} px-2 text-sm`}
        >
          {t("zone.settings")}
        </button>
        <button
          type="button"
          aria-label={t("zone.moveUp", position)}
          aria-disabled={index === 0}
          onClick={(event) => move(event.currentTarget, index - 1)}
          className={ICON_BUTTON_STYLE}
        >
          <ArrowUpIcon />
        </button>
        <button
          type="button"
          aria-label={t("zone.moveDown", position)}
          aria-disabled={index === count - 1}
          onClick={(event) => move(event.currentTarget, index + 1)}
          className={ICON_BUTTON_STYLE}
        >
          <ArrowDownIcon />
        </button>
        <button
          type="button"
          aria-label={t(isHidden ? "zone.show" : "zone.hide", position)}
          onClick={() => hidden.onChange(!isHidden)}
          className={ICON_BUTTON_STYLE}
        >
          {isHidden ? <EyeOffIcon /> : <EyeIcon />}
        </button>
        <button type="button" aria-label={t("zone.delete", position)} onClick={onDelete} className={ICON_BUTTON_STYLE}>
          <TrashIcon />
        </button>
      </div>
      {isSettingsOpen && (
        <div id={settingsId} className="border-b border-divider bg-card p-3">
          <BlockSettings name={name} type={type} />
        </div>
      )}
      <div ref={content} className="p-3">
        <View name={`${name}.data`} />
      </div>
    </section>
  );
}
