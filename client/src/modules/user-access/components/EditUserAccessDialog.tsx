import { useEffect, useId, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { withViewActions } from "@shared/access/catalog";
import type { CurrentUser } from "@shared/api/authContract";
import { userAccessSchema, type UserAccessInput } from "@shared/validation/access.schema";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ActionPicker } from "../../access/ActionPicker";
import { useMyAccess } from "../../access/useMyAccess";
import { usePackageOptions } from "../../access/usePackageOptions";
import { fullName } from "../../users/fullName";
import { actionSources, isForEveryone } from "../packageAccess";
import { updateUserAccess } from "../userAccess.api";
import { useUserAccessDetails } from "../useUserAccessDetails";
import { PackagePicker } from "./PackagePicker";

interface EditUserAccessDialogProps {
  person: CurrentUser;
  /** Dugme ostaje zauzeto dok se lista ne osvježi. */
  onSaved: () => Promise<void>;
  onClose: () => void;
}

export function EditUserAccessDialog({ person, onSaved, onClose }: EditUserAccessDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USER_ACCESS);
  const { t: tCommon } = useTranslation();
  const formId = useId();
  const { data: myAccess } = useMyAccess();
  const details = useUserAccessDetails(person.id);
  const options = usePackageOptions();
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
  useEffect(() => {
    if (!details.data) return;
    const { packages, directActions } = details.data;
    reset({
      packageIds: packages.filter((item) => !isForEveryone(item)).map(({ id }) => id),
      // Kao server pri upisu, da se vidi tačno ono što će biti sačuvano.
      actions: withViewActions(directActions),
    });
  }, [details.data, reset]);

  const editable = myAccess?.actions ?? [];
  const isLoaded = details.data !== undefined && options.data !== undefined;
  const failed = [details, options].find(({ data, error }) => data === undefined && error !== null);

  function submitWhenLoaded(event: FormEvent): void {
    if (!isLoaded) return event.preventDefault();
    void submit(event);
  }

  return (
    <Dialog
      title={t("dialog.edit", { name: fullName(person) })}
      width="page"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={BUTTON_STYLE.outline}>
            {tCommon("dialog.cancel")}
          </button>
          <button
            type="submit"
            form={formId}
            aria-disabled={isPending || !isLoaded}
            aria-busy={isPending}
            className={BUTTON_STYLE.primary}
          >
            {tCommon("dialog.save")}
          </button>
        </>
      }
    >
      <Alert tone="error">{alertMessage}</Alert>
      <p className="mb-4 wrap-anywhere text-muted">{person.email}</p>
      <form id={formId} noValidate onSubmit={submitWhenLoaded}>
        {isLoaded ? (
          <div className="grid gap-4">
            <div>
              <Alert tone="error">{errorOf("packageIds")}</Alert>
              <PackagePicker
                options={options.data}
                assigned={details.data.packages}
                selectedIds={packageIds}
                onChange={(changed) => form.setValue("packageIds", changed)}
                editable={editable}
              />
            </div>
            <div>
              <Alert tone="error">{errorOf("actions")}</Alert>
              <ActionPicker
                selected={actions}
                onChange={(changed) => form.setValue("actions", changed)}
                lockedBy={actionSources(
                  details.data.packages.filter((item) => isForEveryone(item) || packageIds.includes(item.id)),
                )}
                editable={editable}
              />
            </div>
          </div>
        ) : failed ? (
          <LoadError error={failed.error} onRetry={() => void failed.refetch()} />
        ) : (
          <LoadingState />
        )}
      </form>
    </Dialog>
  );
}
