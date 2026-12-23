import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { BankDetails, BankListItem } from "@shared/api/bankContract";
import { queryKeys } from "../../../api/queryKeys";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useScreenTexts } from "../../access/useScreenTexts";
import { createBank, updateBank } from "../banks.api";
import { useBankDetails } from "../useBankDetails";
import { useBankForm } from "../useBankForm";
import { BankDetailsList } from "./BankDetailsList";
import { BankFormDialog } from "./BankFormDialog";

export type OpenBankDialog = { kind: "create" } | { kind: "edit" | "view"; bank: BankListItem };

interface BankDialogsProps {
  open: OpenBankDialog;
  onClose: () => void;
  /** Poruka o uspjehu; dijalog se zatvara. */
  onDone: (message: string) => void;
}

export function BankDialogs({ open, onClose, onDone }: BankDialogsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const queryClient = useQueryClient();

  /**
   * Samo liste: osvježeni detalji bi u već otvorenu formu donijeli novu verziju uz stare vrijednosti.
   * Dijalog se zatvara poslije liste, da fokus ne vrati na red kojeg više nema.
   */
  async function finish(message: string): Promise<void> {
    await queryClient.invalidateQueries({ queryKey: queryKeys.banks.lists });
    onDone(message);
  }

  if (open.kind === "create") {
    return <CreateBankDialog onSaved={(place) => finish(t("done.created", { name: t("name", { place }) }))} onClose={onClose} />;
  }
  return (
    <ExistingBankDialog
      bank={open.bank}
      isEditing={open.kind === "edit"}
      onSaved={(place) => finish(t("done.updated", { name: t("name", { place }) }))}
      onClose={onClose}
    />
  );
}

interface BankDialogProps {
  onSaved: (place: string) => Promise<void>;
  onClose: () => void;
}

function CreateBankDialog({ onSaved, onClose }: BankDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const bankForm = useBankForm({ save: createBank, onSaved });
  return <BankFormDialog title={t("button.create")} bankForm={bankForm} onClose={onClose} />;
}

interface ExistingBankDialogProps extends BankDialogProps {
  bank: BankListItem;
  isEditing: boolean;
}

/** Forma se otvara tek s učitanim podacima, jer nosi verziju koju server provjerava. */
function ExistingBankDialog({ bank, isEditing, onSaved, onClose }: ExistingBankDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const { title: screenTitle } = useScreenTexts(SCREEN.BANKS);
  const { data, error, refetch } = useBankDetails(bank.id);

  if (data && isEditing) return <EditBankDialog bank={data} onSaved={onSaved} onClose={onClose} />;
  return (
    <Dialog title={t("name", { place: bank.place })} eyebrow={screenTitle} layout="panel" onClose={onClose}>
      {data ? (
        <BankDetailsList bank={data} />
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </Dialog>
  );
}

function EditBankDialog({ bank, onSaved, onClose }: BankDialogProps & { bank: BankDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const bankForm = useBankForm({
    bank,
    save: (input) => updateBank(bank.id, { ...input, version: bank.version }),
    onSaved,
  });
  return <BankFormDialog title={t("name", { place: bank.place })} bankForm={bankForm} onClose={onClose} />;
}
