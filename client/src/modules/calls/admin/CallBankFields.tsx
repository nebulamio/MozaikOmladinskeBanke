import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useController, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import type { CallBankOption } from "@shared/api/callContract";
import { callBankOptionsQuerySchema } from "@shared/validation/callQuery.schema";
import { queryKeys } from "../../../api/queryKeys";
import { Checkbox } from "../../../components/form/Checkbox";
import { FieldGroup } from "../../../components/form/FieldGroup";
import { TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { formatAmount, formatCount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fetchCallBankOptions } from "../calls.api";
import type { CallForm } from "./useCallForm";

const sum = (banks: readonly CallBankOption[], valueOf: (bank: CallBankOption) => number) =>
  banks.reduce((total, bank) => total + valueOf(bank), 0);

interface CallBankFieldsProps {
  callForm: CallForm;
  /** Poziv koji se uređuje: nude se i banke koje već ima. */
  callId?: number;
}

/** Banke poziva: nude se aktivne banke koje imaju izabranu godinu, s planom za izabranu vrstu granta. */
export function CallBankFields({ callForm, callId }: CallBankFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.CALLS);
  const { t: tBanks } = useTranslation(I18N_NAMESPACE.BANKS);
  const { control } = callForm.form;
  const [year, grantType] = useWatch({ control, name: ["year", "grantType"] });
  const { field } = useController({ control, name: "bankIds" });
  const [removedCount, setRemovedCount] = useState(0);
  const query = callBankOptionsQuerySchema.safeParse({ year, grantType, callId });
  const options = useQuery({
    queryKey: query.success ? queryKeys.calls.bankOptions(query.data) : queryKeys.calls.noBankOptions,
    queryFn: () => (query.success ? fetchCallBankOptions(query.data) : []),
    enabled: query.success,
    // Ponuda se čita pri svakom otvaranju: po njoj se izbor čisti, pa ne smije biti iz ranijeg otvaranja forme.
    gcTime: 0,
  });
  const { data: banks, isFetching } = options;
  const selectedIds: readonly number[] = field.value;
  const { onChange } = field;

  // Druga godina nudi druge banke: u izboru ostaju samo one koje se i dalje nude.
  useEffect(() => {
    if (!banks || isFetching) return;
    const offered = new Set(banks.map(({ id }) => id));
    const kept = selectedIds.filter((id) => offered.has(id));
    if (kept.length === selectedIds.length) return;
    onChange(kept);
    setRemovedCount(selectedIds.length - kept.length);
  }, [banks, isFetching, selectedIds, onChange]);

  // Bez kvačica greška izbora dovodi fokus na poruku.
  const emptyState = { ref: field.ref, tabIndex: -1, className: "text-muted outline-none" };

  function select(bankIds: number[]): void {
    setRemovedCount(0);
    onChange(bankIds);
  }

  return (
    <FieldGroup label={t("field.banks")} error={callForm.errorOf("bankIds")}>
      {(group) => {
        if (!query.success) return <p {...emptyState}>{t("banks.chooseYear")}</p>;
        if (!banks) {
          return options.error ? <LoadError error={options.error} onRetry={() => void options.refetch()} /> : <LoadingState />;
        }
        if (banks.length === 0) return <p {...emptyState}>{t("banks.empty", { year: query.data.year })}</p>;
        const selected = banks.filter(({ id }) => selectedIds.includes(id));
        return (
          <>
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <p role="status" className="text-hint text-muted">
                {t("banks.selected", { count: selected.length, total: banks.length })}
                {removedCount > 0 && ` ${t("banks.removed", { count: removedCount })}`}
              </p>
              <div className="flex flex-wrap gap-x-4">
                <button type="button" onClick={() => select(banks.map(({ id }) => id))} className={TEXT_LINK_STYLE}>
                  {t("banks.selectAll")}
                </button>
                <button type="button" onClick={() => select([])} className={TEXT_LINK_STYLE}>
                  {t("banks.clear")}
                </button>
              </div>
            </div>
            <ul className="grid max-h-80 overflow-y-auto max-sm:max-h-60 rounded-field border border-field sm:grid-cols-2">
              {banks.map((bank, index) => (
                <li key={bank.id} className="border-b border-soft">
                  <label className="flex min-h-touch cursor-pointer items-center gap-2.5 px-3 py-1.5 has-checked:bg-surface">
                    <Checkbox
                      {...group}
                      ref={index === 0 ? field.ref : undefined}
                      checked={selectedIds.includes(bank.id)}
                      onChange={({ target }) =>
                        select(target.checked ? [...selectedIds, bank.id] : selectedIds.filter((id) => id !== bank.id))
                      }
                      onBlur={field.onBlur}
                    />
                    <span className="min-w-0 flex-1 wrap-anywhere">{tBanks("name", { place: bank.place })}</span>
                    <span className="text-hint whitespace-nowrap text-muted">{formatAmount(bank.budget)}</span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="flex flex-wrap gap-x-6 font-semibold">
              <span>{t("banks.totalBudget", { amount: formatAmount(sum(selected, ({ budget }) => budget)) })}</span>
              <span>{t("banks.plannedCount", { count: formatCount(sum(selected, ({ plannedCount }) => plannedCount ?? 0)) })}</span>
            </p>
          </>
        );
      }}
    </FieldGroup>
  );
}
