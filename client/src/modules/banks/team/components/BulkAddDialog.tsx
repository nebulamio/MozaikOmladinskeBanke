import { useState } from "react";
import { useTranslation } from "react-i18next";
import { isAssignableBank, planTeamJoin } from "@shared/access/teamRules";
import { useSingleMutation } from "../../../../api/useSingleMutation";
import { LoadError } from "../../../../components/ui/LoadError";
import { LoadingState } from "../../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";
import { addPeopleToBanks } from "../bankTeam.api";
import { useBankOptions, useRefreshTeam } from "../useBankTeam";
import { BankChecklist } from "./BankChecklist";
import { BulkTeamDialog, type BulkDialogProps } from "./BulkTeamDialog";

/** Označene osobe u izabrane banke, s ulogom koju već imaju te godine; ko ne može, preskače se i u pregledu piše zašto. */
export function BulkAddDialog({ people, year, onDone, onClose }: BulkDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const [bankIds, setBankIds] = useState<number[]>([]);
  const { data, error: loadError, refetch } = useBankOptions(year);
  const refresh = useRefreshTeam();
  const banks = data?.filter(isAssignableBank) ?? [];
  const rows = people.map((person) => {
    const { added, skipped } = planTeamJoin(person, bankIds);
    return {
      person,
      teamRole: person.assignments[0]?.teamRole,
      changedBankIds: added.map(({ bankId }) => bankId),
      skipped,
    };
  });
  const { run, isPending, error } = useSingleMutation(async () => {
    const result = await addPeopleToBanks({ year, userIds: people.map(({ id }) => id), bankIds });
    onDone(t("bulk.added", { count: result.added, skipped: result.skipped }));
  }, refresh);

  return (
    <BulkTeamDialog
      title={t("bulk.add")}
      year={year}
      rows={rows}
      hasBanks={bankIds.length > 0}
      placeOf={(bankId) => banks.find(({ id }) => id === bankId)?.place ?? ""}
      confirmLabel={t("team.add")}
      onConfirm={run}
      isPending={isPending}
      error={error}
      onClose={onClose}
    >
      {data ? (
        <BankChecklist banks={banks} emptyText={t("bulk.noActiveBanks")} selectedIds={bankIds} onChange={setBankIds} />
      ) : loadError ? (
        <LoadError error={loadError} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </BulkTeamDialog>
  );
}
