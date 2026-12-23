import { useId, useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import { ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ArrowDownIcon, ArrowUpIcon, EyeIcon, EyeOffIcon, PencilIcon, TrashIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { INVALID_BLOCK } from "../editor/editorStyles";
import { FieldErrorBox } from "../editor/FieldErrorBox";
import { PageViewProvider } from "../editor/PageContentContext";
import { BLOCK_VIEW, SPACING_STYLE } from "./blockViews";

interface BlockItemProps {
  block: PageBlock;
  index: number;
  count: number;
  /** Poruka poslije neuspjelog čuvanja stranice, npr. dugme vodi na obrisan blok. */
  error: string | undefined;
  onEdit: () => void;
  onMove: (to: number) => void;
  onToggle: () => void;
  onDelete: () => void;
}

/** Jedan blok u uređivanju: kako izgleda na stranici i traka s radnjama. */
export function BlockItem({ block, index, count, error, onEdit, onMove, onToggle, onDelete }: BlockItemProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { type, isHidden, spacing } = block;
  const label = t(`block.${type}.name`);
  const position = { block: label, number: index + 1 };
  const View = BLOCK_VIEW[type];
  const errorId = useId();
  const moveButton = useRef<HTMLButtonElement | null>(null);

  // Pomjeranje u DOM-u skida fokus s dugmeta.
  useLayoutEffect(() => {
    moveButton.current?.focus();
    moveButton.current = null;
  }, [index]);

  function move(button: HTMLButtonElement, to: number): void {
    if (to < 0 || to >= count) return;
    moveButton.current = button;
    onMove(to);
  }

  return (
    <section
      aria-label={t("zone.block", position)}
      className={`rounded-panel border bg-canvas ${error ? "border-danger" : isHidden ? "border-dashed border-field" : "border-divider"}`}
    >
      <div className="flex flex-wrap items-center gap-1 border-b border-divider px-3 py-1">
        <p className="mr-auto text-sm font-semibold">
          {label}
          {isHidden && <span className="font-normal text-muted"> · {t("zone.hidden")}</span>}
        </p>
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
          onClick={onToggle}
          className={ICON_BUTTON_STYLE}
        >
          {isHidden ? <EyeOffIcon /> : <EyeIcon />}
        </button>
        <button
          type="button"
          aria-label={t("zone.edit", position)}
          aria-describedby={error && errorId}
          {...(error && INVALID_BLOCK)}
          onClick={onEdit}
          className={ICON_BUTTON_STYLE}
        >
          <PencilIcon />
        </button>
        <button type="button" aria-label={t("zone.delete", position)} onClick={onDelete} className={ICON_BUTTON_STYLE}>
          <TrashIcon />
        </button>
      </div>
      <div className="overflow-hidden p-3">
        <PageViewProvider content={block} isPreview>
          <div className={SPACING_STYLE[spacing]}>
            <View name="data" isContained />
          </div>
        </PageViewProvider>
        <FieldErrorBox id={errorId} message={error} isLive />
      </div>
    </section>
  );
}
