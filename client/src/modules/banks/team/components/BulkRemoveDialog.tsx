import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { BankPerson } from "@shared/api/bankContract";
import { DEFAULT_LOCALE } from "@shared/constants/locale.const";
import { textCollator } from "@shared/i18n/textCollator";
import { ConfirmDialog } from "../../../../components/ui/ConfirmDialog";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";
import { removePeopleFromBanks } from "../bankTeam.api";
import { useRefreshTeam } from "../useBankTeam";
import { BankChecklist, type ChecklistBank } from "./BankChecklist";
import { BulkTeamDialog, type BulkDialogProps } from "./BulkTeamDialog";

/** Banke označenih osoba, s brojem osoba u svakoj. */
function banksOf(people: readonly BankPerson[]): Required<ChecklistBank>[] {
  const banks = new Map<number, Required<ChecklistBank>>();
  for (const { bankId, place } of people.flatMap(({ assignments }) => assignments)) {
    const peopleCount = (banks.get(bankId)?.peopleCount ?? 0) + 1;
    banks.set(bankId, { id: bankId, place, peopleCount });
  }
  const { compare } = textCollator(DEFAULT_LOCALE);
  return [...banks.values()].sort((a, b) => compare(a.place, b.place));
}

/** Označene osobe iz izabranih banaka; prije uklanjanja uvijek pita. */
export function BulkRemoveDialog({ people, year, onDone, onClose }: BulkDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const [bankIds, setBankIds] = useState<number[]>([]);
  const [isAsking, setIsAsking] = useState(false);
  const refresh = useRefreshTeam();
  const banks = banksOf(people);
  const rows = people.map((person) => ({
    person,
    teamRole: person.assignments[0]?.teamRole,
    changedBankIds: person.assignments.map(({ bankId }) => bankId).filter((id) => bankIds.includes(id)),
    skipped: [],
  }));
  const count = rows.reduce((total, { changedBankIds }) => total + changedBankIds.length, 0);

  return (
    <>
      <BulkTeamDialog
        title={t("bulk.remove")}
        year={year}
        rows={rows}
        hasBanks={bankIds.length > 0}
        isRemoving
        placeOf={(bankId) => banks.find(({ id }) => id === bankId)?.place ?? ""}
        confirmLabel={t("team.removeConfirm")}
        onConfirm={() => setIsAsking(true)}
        onClose={onClose}
      >
        <BankChecklist banks={banks} emptyText={t("bulk.noBanks")} selectedIds={bankIds} onChange={setBankIds} />
      </BulkTeamDialog>
      {isAsking && (
        <ConfirmDialog
          title={t("bulk.removeTitle")}
          text={t("bulk.removeText", { count, year })}
          confirmLabel={t("team.removeConfirm")}
          isDangerous
          onConfirm={async () => {
            const { removed } = await removePeopleFromBanks({ year, userIds: people.map(({ id }) => id), bankIds });
            onDone(t("bulk.removed", { count: removed }));
          }}
          onDone={refresh}
          onClose={() => setIsAsking(false)}
        />
      )}
    </>
  );
}
