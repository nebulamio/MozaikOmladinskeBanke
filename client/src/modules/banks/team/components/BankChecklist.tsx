import { useTranslation } from "react-i18next";
import { BULK_TEAM_BANKS_MAX } from "@shared/constants/teamRole.const";
import { Checkbox } from "../../../../components/form/Checkbox";
import { FieldGroup } from "../../../../components/form/FieldGroup";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";

export interface ChecklistBank {
  id: number;
  place: string;
  /** Koliko označenih osoba je u banci. */
  peopleCount?: number;
}

interface BankChecklistProps {
  banks: readonly ChecklistBank[];
  /** Kad nema nijedne banke za izbor. */
  emptyText: string;
  selectedIds: readonly number[];
  onChange: (bankIds: number[]) => void;
}

/** Izbor više banaka; redoslijed izbora se čuva, jer osoba s ulogom za jednu banku ide u prvu izabranu. */
export function BankChecklist({ banks, emptyText, selectedIds, onChange }: BankChecklistProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const isFull = selectedIds.length >= BULK_TEAM_BANKS_MAX;
  if (banks.length === 0) return <p className="text-muted">{emptyText}</p>;
  return (
    <FieldGroup label={t("bulk.banks")} hint={isFull ? t("bulk.maxBanks", { max: BULK_TEAM_BANKS_MAX }) : undefined}>
      {(control) => (
        <ul className="grid max-h-64 overflow-y-auto rounded-field border border-divider sm:grid-cols-2 xl:grid-cols-3">
          {banks.map(({ id, place, peopleCount }) => (
            <li key={id}>
              <label className="flex min-h-touch cursor-pointer items-center gap-2.5 px-3 hover:bg-row md:min-h-control">
                <Checkbox
                  {...control}
                  disabled={isFull && !selectedIds.includes(id)}
                  checked={selectedIds.includes(id)}
                  onChange={(event) =>
                    onChange(event.target.checked ? [...selectedIds, id] : selectedIds.filter((selected) => selected !== id))
                  }
                />
                <span className="min-w-0 flex-1 wrap-anywhere">{place}</span>
                {peopleCount !== undefined && (
                  <span className="text-hint text-muted">{t("bulk.peopleInBank", { count: peopleCount })}</span>
                )}
              </label>
            </li>
          ))}
        </ul>
      )}
    </FieldGroup>
  );
}
