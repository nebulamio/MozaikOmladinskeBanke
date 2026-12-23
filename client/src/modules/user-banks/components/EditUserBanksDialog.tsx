import { useLayoutEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { CurrentUser } from "@shared/api/authContract";
import { userBanksSchema, type UserBanksInput } from "@shared/validation/userBanks.schema";
import { queryKeys } from "../../../api/queryKeys";
import { FormDialog } from "../../../components/form/FormDialog";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fullName } from "../../access/fullName";
import { useScreenTexts } from "../../access/useScreenTexts";
import { useBankOptions } from "../../banks/team/useBankTeam";
import { fetchUserBanks, updateUserBanks } from "../userBanks.api";
import { BankPicker } from "./BankPicker";

interface EditUserBanksDialogProps {
  person: CurrentUser;
  year: number;
  /** Dugme ostaje zauzeto dok se lista ne osvježi. */
  onSaved: () => Promise<void>;
  onClose: () => void;
}

export function EditUserBanksDialog({ person, year, onSaved, onClose }: EditUserBanksDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USER_BANKS);
  const { title: screenTitle } = useScreenTexts(SCREEN.USER_BANKS);
  // Svako otvaranje čita stanje sa servera, a ponovno čitanje ne smije pregaziti započet izbor.
  const details = useQuery({
    queryKey: queryKeys.userBanks.details(person.id, year),
    queryFn: () => fetchUserBanks(person.id, year),
    gcTime: 0,
    staleTime: Infinity,
  });
  const banks = useBankOptions(year);
  // Kroz `useMutation`, da istekla sesija i oduzeto pravo odmah osvježe prijavu i spisak prava.
  const { mutateAsync: save } = useMutation({
    mutationFn: (input: UserBanksInput) => updateUserBanks(person.id, input),
  });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<UserBanksInput, UserBanksInput>({
    schema: userBanksSchema,
    defaultValues: { year, bankIds: [] },
    onSubmit: async (input) => {
      await save(input);
      await onSaved();
    },
  });
  const bankIds = useWatch({ control: form.control, name: "bankIds" });

  const { reset } = form;
  // Prije crtanja, da se izbor ni na tren ne pokaže prazan.
  useLayoutEffect(() => {
    if (details.data) reset({ year, bankIds: details.data.assigned.map(({ id }) => id) });
  }, [details.data, year, reset]);

  const error = details.error ?? banks.error;
  const isLoaded = details.data !== undefined && banks.data !== undefined;

  return (
    <FormDialog
      title={t("dialog.edit", { name: fullName(person), year })}
      eyebrow={screenTitle}
      onSubmit={submit}
      isPending={isPending}
      isLoading={!isLoaded}
      alertMessage={alertMessage}
      onClose={onClose}
    >
      <p className="mb-4 wrap-anywhere text-muted">{person.email}</p>
      {isLoaded ? (
        <>
          <Alert tone="error">{errorOf("bankIds")}</Alert>
          <BankPicker
            banks={banks.data}
            team={details.data.team}
            selectedIds={bankIds}
            onChange={(changed) => form.setValue("bankIds", changed)}
          />
        </>
      ) : error ? (
        <LoadError error={error} onRetry={() => void Promise.all([details.refetch(), banks.refetch()])} />
      ) : (
        <LoadingState />
      )}
    </FormDialog>
  );
}
