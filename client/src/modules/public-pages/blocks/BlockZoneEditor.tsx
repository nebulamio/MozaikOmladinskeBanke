import { useEffect, useRef, useState } from "react";
import { get, useFormContext, type FieldErrors } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { BLOCK_COUNT_MAX, type BlockType } from "@shared/constants/pageBlock.const";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import { useAnnounce } from "../../../components/ui/Announcer";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { PlusIcon } from "../../../components/ui/icons";
import { getFieldErrorMessage } from "../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { usePageValue } from "../editor/PageContentContext";
import { AddBlockDialog } from "./AddBlockDialog";
import { BlockDialog } from "./BlockDialog";
import { BlockItem } from "./BlockItem";
import type { BlockZoneProps } from "./BlockZone";
import { createBlock } from "./createBlock";

/** Prva poruka bilo gdje u bloku; polja su u prozoru bloka, pa se na stranici prikazuje uz cijeli blok. */
function findMessage(errors: unknown): string | undefined {
  if (typeof errors !== "object" || errors === null) return undefined;
  if ("message" in errors && typeof errors.message === "string") return getFieldErrorMessage(errors.message);
  return Object.values(errors).map(findMessage).find(Boolean);
}

/** Blokovi jednog mjesta u uređivanju: dodavanje, izmjena, pomjeranje, sakrivanje i brisanje. */
export default function BlockZoneEditor({ name, isColumn = false }: BlockZoneProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { setValue, formState } = useFormContext();
  const blocks = usePageValue<PageBlock[]>(name);
  const [isAdding, setIsAdding] = useState(false);
  /** Novi blok nije na stranici dok se ne potvrdi. */
  const [edited, setEdited] = useState<PageBlock | null>(null);
  const [deletedId, setDeletedId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);
  const isFull = blocks.length >= BLOCK_COUNT_MAX;
  const errors: FieldErrors = formState.errors;
  useAnnounce(message);

  // Dijalog se prvo mora zatvoriti; dok je otvoren, ostatak stranice ne prima fokus.
  const isDeleted = useRef(false);
  useEffect(() => {
    if (deletedId !== null || !isDeleted.current) return;
    isDeleted.current = false;
    addButton.current?.focus();
  }, [deletedId]);

  function setBlocks(next: PageBlock[]): void {
    setValue(name, next, { shouldDirty: true, shouldValidate: formState.isSubmitted });
  }

  function save(block: PageBlock): void {
    const isNew = !blocks.some(({ id }) => id === block.id);
    setBlocks(isNew ? [...blocks, block] : blocks.map((item) => (item.id === block.id ? block : item)));
    setEdited(null);
  }

  function move(block: PageBlock, to: number): void {
    const next = blocks.filter(({ id }) => id !== block.id);
    next.splice(to, 0, block);
    setBlocks(next);
    setMessage(t("zone.moved", { block: t(`block.${block.type}.name`), number: to + 1, total: blocks.length }));
  }

  return (
    <div className="w-full space-y-3 text-left text-ink">
      {blocks.map((block, index) => (
        <BlockItem
          key={block.id}
          block={block}
          index={index}
          count={blocks.length}
          error={findMessage(get(errors, `${name}.${index}`))}
          onEdit={() => setEdited(block)}
          onMove={(to) => move(block, to)}
          onToggle={() =>
            setBlocks(blocks.map((item) => (item.id === block.id ? { ...item, isHidden: !item.isHidden } : item)))
          }
          onDelete={() => setDeletedId(block.id)}
        />
      ))}
      <button
        ref={addButton}
        type="button"
        aria-disabled={isFull}
        onClick={() => !isFull && setIsAdding(true)}
        className={`${BUTTON_STYLE.secondary} w-full border-2 border-dashed border-field`}
      >
        <PlusIcon className="size-4" />
        {t("zone.add")}
      </button>
      {isAdding && (
        <AddBlockDialog
          isColumn={isColumn}
          onAdd={(type: BlockType) => {
            setIsAdding(false);
            setEdited(createBlock(type));
          }}
          onClose={() => setIsAdding(false)}
        />
      )}
      {edited && <BlockDialog block={edited} onSave={save} onClose={() => setEdited(null)} />}
      {deletedId !== null && (
        <ConfirmDialog
          title={t("zone.deleteTitle")}
          text={t("zone.deleteText")}
          confirmLabel={t("zone.deleteConfirm")}
          isDangerous
          onConfirm={async () => undefined}
          onDone={() => {
            setBlocks(blocks.filter(({ id }) => id !== deletedId));
            setMessage(t("zone.deleted"));
            setDeletedId(null);
            isDeleted.current = true;
          }}
          onClose={() => setDeletedId(null)}
        />
      )}
    </div>
  );
}
