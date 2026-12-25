import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { PackageWithActions } from "@shared/api/accessContract";
import { INPUT_STYLE } from "../../../components/form/inputStyles";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { SectionTitle } from "../../../components/ui/SectionTitle";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { PACKAGE_GRID_STYLE, PackageCard } from "./PackageCard";

const NOT_CHOSEN = "";

interface PackagePickerProps {
  /** Paketi koje osoba ima bez dodjele: paket koji imaju svi i paketi uloga iz timova banaka. Ne mijenjaju se. */
  automatic: readonly PackageWithActions[];
  assignable: readonly PackageWithActions[];
  selectedIds: readonly number[];
  onChange: (packageIds: number[]) => void;
}

export function PackagePicker({ automatic, assignable, selectedIds, onChange }: PackagePickerProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USER_ACCESS);
  const [chosenId, setChosenId] = useState(NOT_CHOSEN);
  const addSelect = useRef<HTMLSelectElement>(null);
  const selected = assignable.filter(({ id }) => selectedIds.includes(id));
  const available = assignable.filter(({ id }) => !selectedIds.includes(id));

  // Izbor se potvrđuje dugmetom: u nekim browserima strelica na zatvorenom selectu odmah mijenja vrijednost.
  function addChosen(): void {
    if (chosenId === NOT_CHOSEN) return;
    onChange([...selectedIds, Number(chosenId)]);
    setChosenId(NOT_CHOSEN);
  }

  function remove(removedId: number): void {
    onChange(selectedIds.filter((id) => id !== removedId));
    // Kartica nestaje zajedno s dugmetom koje je imalo fokus.
    addSelect.current?.focus();
  }

  return (
    <section>
      <SectionTitle>{t("field.packages")}</SectionTitle>
      <p role="status" className="sr-only">
        {t("package.selected", { count: selected.length })}
      </p>
      <ul className={PACKAGE_GRID_STYLE}>
        {automatic.map((item) => (
          <PackageCard key={item.id} item={item} />
        ))}
        {selected.map((item) => (
          <PackageCard key={item.id} item={item} onRemove={() => remove(item.id)} />
        ))}
        {assignable.length > 0 && (
          <li className="flex min-h-15 items-center gap-2 rounded-field border border-dashed border-field px-2 py-1.5">
            {/* Ostaje i kad su svi paketi dodani, da fokus ne nestane poslije zadnjeg izbora. */}
            <select
              ref={addSelect}
              aria-label={t("package.choose")}
              value={chosenId}
              onChange={(event) => setChosenId(event.target.value)}
              className={`${INPUT_STYLE} flex-1 md:min-h-control`}
            >
              <option value={NOT_CHOSEN}>{t("package.choose")}</option>
              {available.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-disabled={chosenId === NOT_CHOSEN}
              onClick={addChosen}
              className={BUTTON_STYLE.secondary}
            >
              {t("package.add")}
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
