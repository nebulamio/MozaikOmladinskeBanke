import { useId, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { BankPerson } from "@shared/api/bankContract";
import { getApiErrorMessage } from "../../../../api/getApiErrorMessage";
import { Alert } from "../../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../../components/ui/buttonStyles";
import { Dialog } from "../../../../components/ui/Dialog";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";
import { BulkPreview, type PreviewRow } from "./BulkPreview";

/** Isto za dodavanje i uklanjanje. */
export interface BulkDialogProps {
  people: readonly BankPerson[];
  year: number;
  onDone: (message: string) => void;
  onClose: () => void;
}

interface BulkTeamDialogProps {
  title: string;
  year: number;
  rows: readonly PreviewRow[];
  /** Bez izabranih banaka nema ni pregleda. */
  hasBanks: boolean;
  isRemoving?: boolean;
  placeOf: (bankId: number) => string;
  confirmLabel: string;
  onConfirm: () => void;
  isPending?: boolean;
  error?: unknown;
  onClose: () => void;
  /** Izbor banaka i uloge. */
  children: ReactNode;
}

/** Okvir grupne izmjene: izbor, pregled po osobi i dugme koje radi samo kad ima šta da se promijeni. */
export function BulkTeamDialog(props: BulkTeamDialogProps) {
  const { title, year, rows, hasBanks, isRemoving = false, placeOf, confirmLabel, onConfirm, isPending = false } = props;
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const { t: tCommon } = useTranslation();
  const summaryId = useId();
  const changed = rows.reduce((total, { changedBankIds }) => total + changedBankIds.length, 0);
  const skipped = rows.reduce((total, row) => total + row.skipped.length, 0);
  const isDisabled = changed === 0 || isPending;

  return (
    <Dialog
      title={title}
      eyebrow={t("bulk.scope", { count: rows.length, year })}
      layout="panel"
      onClose={props.onClose}
      footer={
        <>
          <p id={summaryId} role="status" className="mr-auto text-muted max-sm:w-full">
            {changed === 0 ? t("bulk.nothing") : t(isRemoving ? "bulk.removeCount" : "bulk.addCount", { count: changed, skipped })}
          </p>
          <button type="button" onClick={props.onClose} className={BUTTON_STYLE.secondary}>
            {tCommon("dialog.cancel")}
          </button>
          <button
            type="button"
            aria-disabled={isDisabled}
            aria-busy={isPending}
            aria-describedby={summaryId}
            onClick={() => !isDisabled && onConfirm()}
            className={isRemoving ? BUTTON_STYLE.danger : BUTTON_STYLE.primary}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <Alert tone="error">{props.error ? getApiErrorMessage(props.error) : null}</Alert>
      <div className="grid gap-5">
        {props.children}
        {hasBanks && <BulkPreview rows={rows} isRemoving={isRemoving} placeOf={placeOf} />}
      </div>
    </Dialog>
  );
}
