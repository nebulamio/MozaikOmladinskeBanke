import { useLayoutEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SCREEN, withViewActions } from "@shared/access/catalog";
import type { Person } from "@shared/api/authContract";
import { userAccessSchema, type UserAccessInput } from "@shared/validation/access.schema";
import { FormDialog } from "../../../components/form/FormDialog";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ActionPicker } from "../../access/ActionPicker";
import { fullName } from "../../access/fullName";
import { useScreenTexts } from "../../access/useScreenTexts";
import { actionSources, isForEveryone } from "../packageAccess";
import { updateUserAccess } from "../userAccess.api";
import { useUserAccessDetails } from "../useUserAccessDetails";
import { PackagePicker } from "./PackagePicker";

interface EditUserAccessDialogProps {
  person: Person;
  /** Dugme ostaje zauzeto dok se lista ne osvježi. */
  onSaved: () => Promise<void>;
  onClose: () => void;
}

export function EditUserAccessDialog({ person, onSaved, onClose }: EditUserAccessDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USER_ACCESS);
  const { title: screenTitle } = useScreenTexts(SCREEN.USER_ACCESS);
  const details = useUserAccessDetails(person.id);
  // Kroz `useMutation`, da istekla sesija i oduzeto pravo odmah osvježe prijavu i spisak prava.
  const { mutateAsync: save } = useMutation({
    mutationFn: (input: UserAccessInput) => updateUserAccess(person.id, input),
  });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<UserAccessInput, UserAccessInput>({
    schema: userAccessSchema,
    defaultValues: { packageIds: [], actions: [] },
    onSubmit: async (input) => {
      await save(input);
      await onSaved();
    },
  });
  const [packageIds, actions] = useWatch({ control: form.control, name: ["packageIds", "actions"] });

  const { reset } = form;
  // Prije crtanja, da se izbor ni na tren ne pokaže prazan.
  useLayoutEffect(() => {
    if (!details.data) return;
    const { packages, directActions } = details.data;
    reset({
      packageIds: packages.filter((item) => !isForEveryone(item)).map(({ id }) => id),
      // Kao server pri upisu, da se vidi tačno ono što će biti sačuvano.
      actions: withViewActions(directActions),
    });
  }, [details.data, reset]);

  const isLoaded = details.data !== undefined;

  return (
    <FormDialog
      title={t("dialog.edit", { name: fullName(person) })}
      eyebrow={screenTitle}
      onSubmit={submit}
      isPending={isPending}
      isLoading={!isLoaded}
      alertMessage={alertMessage}
      onClose={onClose}
    >
      <p className="mb-4 wrap-anywhere text-muted">{person.email}</p>
      {isLoaded ? (
        <div className="grid gap-6">
          <div>
            <Alert tone="error">{errorOf("packageIds")}</Alert>
            <PackagePicker
              automatic={[...details.data.packages.filter(isForEveryone), ...details.data.teamRolePackages]}
              assignable={details.data.assignablePackages}
              selectedIds={packageIds}
              onChange={(changed) => form.setValue("packageIds", changed)}
            />
          </div>
          <div>
            <Alert tone="error">{errorOf("actions")}</Alert>
            <ActionPicker
              selected={actions}
              onChange={(changed) => form.setValue("actions", changed)}
              lockedBy={actionSources([
                ...details.data.packages.filter(isForEveryone),
                ...details.data.assignablePackages.filter(({ id }) => packageIds.includes(id)),
              ])}
            />
          </div>
        </div>
      ) : details.error ? (
        <LoadError error={details.error} onRetry={() => void details.refetch()} />
      ) : (
        <LoadingState />
      )}
    </FormDialog>
  );
}
