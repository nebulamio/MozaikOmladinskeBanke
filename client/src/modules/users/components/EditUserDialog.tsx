import { FormProvider } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { Person } from "@shared/api/authContract";
import type { UserDetails } from "@shared/api/accessContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { updateUserSchema, type UpdateUserInput } from "@shared/validation/user.schema";
import { queryKeys } from "../../../api/queryKeys";
import { FormDialog } from "../../../components/form/FormDialog";
import { useApiForm } from "../../../components/form/useApiForm";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { SectionTitle } from "../../../components/ui/SectionTitle";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fullName } from "../../access/fullName";
import { useScreenTexts } from "../../access/useScreenTexts";
import { PersonalDataFields } from "../../auth/components/PersonalDataFields";
import { fetchUserDetails, updateUser } from "../users.api";
import { UserNameFields } from "./UserNameFields";

interface EditUserDialogProps {
  user: Person;
  onSaved: (name: string) => void;
  onClose: () => void;
}

export function EditUserDialog({ user, onSaved, onClose }: EditUserDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { title: screenTitle } = useScreenTexts(SCREEN.USERS);
  const { data, error, refetch, isFetchedAfterMount } = useQuery({
    queryKey: queryKeys.users.details(user.id),
    queryFn: () => fetchUserDetails(user.id),
    // Iz otvorenog pregleda podaci su još u memoriji; forma se uvijek puni sa servera, i to jednom,
    // da novo čitanje u pozadini ne pregazi unos.
    refetchOnMount: "always",
    staleTime: Infinity,
  });

  // Forma nastaje tek s podacima, pa polja odmah imaju sačuvane vrijednosti.
  if (data && isFetchedAfterMount && !error) return <EditUserForm details={data} onSaved={onSaved} onClose={onClose} />;
  return (
    <Dialog title={t("update.title")} eyebrow={screenTitle} layout="panel" onClose={onClose}>
      {error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />}
    </Dialog>
  );
}

interface EditUserFormProps extends Omit<EditUserDialogProps, "user"> {
  details: UserDetails;
}

function EditUserForm({ details, onSaved, onClose }: EditUserFormProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { title: screenTitle } = useScreenTexts(SCREEN.USERS);
  const { id, firstName, lastName, email, profile } = details;
  // Kroz `useMutation`, da istekla sesija i oduzeto pravo odmah osvježe prijavu i spisak prava.
  const { mutateAsync } = useMutation({ mutationFn: (input: UpdateUserInput) => updateUser(id, input) });
  const userForm = useApiForm<UpdateUserInput, UpdateUserInput>({
    schema: updateUserSchema,
    defaultValues: { firstName, lastName, email, personal: profile },
    onSubmit: async (input) => {
      await mutateAsync(input);
      onSaved(fullName(input));
    },
    fieldByErrorKey: { [ErrorKey.USER.EMAIL_TAKEN]: "email" },
  });
  const { form, submit, errorOf, isPending, alertMessage } = userForm;

  return (
    <FormDialog
      title={t("update.title")}
      eyebrow={screenTitle}
      onSubmit={submit}
      isPending={isPending}
      alertMessage={alertMessage}
      className="grid gap-3.5 sm:grid-cols-2"
      onClose={onClose}
    >
      <UserNameFields
        firstName={{ registration: form.register("firstName"), error: errorOf("firstName") }}
        lastName={{ registration: form.register("lastName"), error: errorOf("lastName") }}
        email={{ registration: form.register("email"), error: errorOf("email") }}
      />
      {profile && (
        <>
          <div className="mt-2 sm:col-span-2">
            <SectionTitle>{t("update.personal")}</SectionTitle>
          </div>
          <FormProvider {...form}>
            <PersonalDataFields errorOf={errorOf} />
          </FormProvider>
        </>
      )}
    </FormDialog>
  );
}
