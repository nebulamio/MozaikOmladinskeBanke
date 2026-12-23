import { useEffect, useRef, useState } from "react";
import { useFieldArray } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { BLOCK_COUNT_MAX, type BlockType } from "@shared/constants/pageBlock.const";
import { useAnnounce } from "../../../components/ui/Announcer";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { PlusIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { AddBlockDialog } from "./AddBlockDialog";
import { BlockEditor } from "./BlockEditor";
import type { BlockZoneProps } from "./BlockZone";
import { createBlock } from "./createBlock";

/** Blokovi jednog mjesta u uređivanju: dodavanje, pomjeranje, sakrivanje i brisanje. */
export default function BlockZoneEditor({ name, isColumn = false }: BlockZoneProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  // `key` umjesto zadanog `id`, jer blok ima svoj id.
  const { fields, append, move, remove } = useFieldArray({ name, keyName: "key" });
  const [isAdding, setIsAdding] = useState(false);
  const [newIndex, setNewIndex] = useState<number | null>(null);
  const [deletedIndex, setDeletedIndex] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);
  const isFull = fields.length >= BLOCK_COUNT_MAX;
  useAnnounce(message);

  // Dijalog se prvo mora zatvoriti; dok je otvoren, ostatak stranice ne prima fokus.
  const isDeleted = useRef(false);
  useEffect(() => {
    if (deletedIndex !== null || !isDeleted.current) return;
    isDeleted.current = false;
    addButton.current?.focus();
  }, [deletedIndex]);

  function add(type: BlockType): void {
    setIsAdding(false);
    setNewIndex(fields.length);
    append(createBlock(type), { shouldFocus: false });
  }

  return (
    <div className="w-full space-y-3 text-left text-ink">
      {fields.map(({ key }, index) => (
        <BlockEditor
          key={key}
          name={`${name}.${index}`}
          index={index}
          count={fields.length}
          isNew={index === newIndex}
          onMove={(to, label) => {
            setNewIndex(null);
            move(index, to);
            setMessage(t("zone.moved", { block: label, number: to + 1, total: fields.length }));
          }}
          onDelete={() => setDeletedIndex(index)}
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
      {isAdding && <AddBlockDialog isColumn={isColumn} onAdd={add} onClose={() => setIsAdding(false)} />}
      {deletedIndex !== null && (
        <ConfirmDialog
          title={t("zone.deleteTitle")}
          text={t("zone.deleteText")}
          confirmLabel={t("zone.deleteConfirm")}
          isDangerous
          onConfirm={async () => undefined}
          onDone={() => {
            setNewIndex(null);
            remove(deletedIndex);
            setMessage(t("zone.deleted"));
            setDeletedIndex(null);
            isDeleted.current = true;
          }}
          onClose={() => setDeletedIndex(null)}
        />
      )}
    </div>
  );
}
