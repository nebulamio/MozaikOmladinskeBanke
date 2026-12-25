import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { BankListItem } from "@shared/api/bankContract";
import type { BankYearDetails } from "@shared/validation/bankYear.schema";
import { queryKeys } from "../../../api/queryKeys";
import { FormDialog } from "../../../components/form/FormDialog";
import { PageNotice } from "../../../components/ui/Alert";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { useLeaveGuard } from "../../../components/ui/useLeaveGuard";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useIsImageUploading } from "../../images/useImageUpload";
import { addBankYear } from "../banks.api";
import { lastAllowedYear, newestYear, nextYear } from "../bankYears";
import { useBankYear } from "../useBankYear";
import { useYearDetailsForm } from "../useBankYearForms";
import { YearDetailsFields } from "./YearDetailsFields";

const EMPTY_DETAILS: BankYearDetails = {
  fundingPackage: null,
  description: null,
  oogProtocol: null,
  oogProtocolDate: null,
  fmProtocol: null,
  fmProtocolDate: null,
  mayorName: null,
  mayorPhone: null,
  mayorEmail: null,
  representativeName: null,
  logoBank: null,
  logoMunicipality: null,
  orangePlannedCount: null,
  orangeMinAmount: null,
  orangeMaxAmount: null,
  bluePlannedCount: null,
  blueMinAmount: null,
  blueMaxAmount: null,
};

interface NewYearDialogProps {
  bank: BankListItem;
  onCreated: (year: number) => void;
  onClose: () => void;
}

/** Nova godina: forma s podacima najnovije; upisuje se tek na „Sačuvaj“. */
export function NewYearDialog({ bank, onCreated, onClose }: NewYearDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const newest = newestYear(bank.years);
  const year = nextYear(bank.years);

  if (newest === null) return <NewYearForm bank={bank} year={year} details={EMPTY_DETAILS} onCreated={onCreated} onClose={onClose} />;
  if (year <= lastAllowedYear()) return <CopiedYear bank={bank} year={year} newest={newest} onCreated={onCreated} onClose={onClose} />;
  return (
    <Dialog title={t("name", { place: bank.place })} eyebrow={t("year.newTitle", { year })} layout="center" onClose={onClose}>
      <PageNotice tone="info">{t("year.tooFar", { year: newest })}</PageNotice>
    </Dialog>
  );
}

function CopiedYear({ newest, ...props }: NewYearDialogProps & { year: number; newest: number }) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const { bank, year, onClose } = props;
  // Iz otvorenog panela te godine podaci su još u memoriji; kopija se uvijek uzima sa servera.
  const { data, error, refetch, isFetchedAfterMount } = useBankYear({ id: bank.id, year: newest }, { refetchOnMount: "always" });
  if (data && isFetchedAfterMount && !error) return <NewYearForm {...props} details={data.details} copiedFrom={newest} />;
  return (
    <Dialog title={t("name", { place: bank.place })} eyebrow={t("year.newTitle", { year })} layout="panel" onClose={onClose}>
      {error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />}
    </Dialog>
  );
}

interface NewYearFormProps extends NewYearDialogProps {
  year: number;
  details: BankYearDetails;
  copiedFrom?: number;
}

function NewYearForm({ bank, year, details, copiedFrom, onCreated, onClose }: NewYearFormProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const queryClient = useQueryClient();
  // Godina ne postoji dok se ne sačuva, pa zatvaranje uvijek pita.
  const { leave, question } = useLeaveGuard(true);
  const isUploading = useIsImageUploading();
  const yearForm = useYearDetailsForm({
    saved: details,
    save: async (input) => {
      await addBankYear(bank.id, { ...input, year });
      await queryClient.invalidateQueries({ queryKey: queryKeys.banks.lists });
      onCreated(year);
    },
  });
  return (
    <>
      <FormDialog
        title={t("name", { place: bank.place })}
        eyebrow={t("year.newTitle", { year })}
        onSubmit={yearForm.submit}
        isPending={yearForm.isPending}
        isLoading={isUploading}
        alertMessage={yearForm.alertMessage}
        onClose={() => leave(onClose)}
      >
        <PageNotice tone="info">
          {copiedFrom === undefined ? t("year.empty") : t("year.copiedFrom", { year: copiedFrom })}
        </PageNotice>
        <YearDetailsFields yearForm={yearForm} municipalityType={bank.municipalityType} />
      </FormDialog>
      {question}
    </>
  );
}
