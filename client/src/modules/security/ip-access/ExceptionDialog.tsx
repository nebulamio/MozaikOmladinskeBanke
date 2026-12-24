import { useMutation } from "@tanstack/react-query";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { IpExceptionListItem } from "@shared/api/securityContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { ACCESS_NOTE_MAX_LENGTH } from "@shared/constants/ipAccess.const";
import { displayRange } from "@shared/security/ipRange";
import { ipExceptionSchema, type IpExceptionInput } from "@shared/validation/security.schema";
import { Field } from "../../../components/form/Field";
import { FormDialog } from "../../../components/form/FormDialog";
import { TextInput } from "../../../components/form/TextInput";
import { useApiForm } from "../../../components/form/useApiForm";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useScreenTexts } from "../../access/useScreenTexts";
import { createIpException, updateIpException } from "../security.api";
import { IpRangeField } from "./IpRangeField";

interface ExceptionDialogProps {
  /** `null`: novi izuzetak. */
  exception: IpExceptionListItem | null;
  onSaved: (range: string) => void;
  onClose: () => void;
}

export function ExceptionDialog({ exception, onSaved, onClose }: ExceptionDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const { title: screenTitle } = useScreenTexts(SCREEN.SECURITY_IP_ACCESS);
  const { mutateAsync } = useMutation({
    mutationFn: async (input: IpExceptionInput) => {
      if (exception) return updateIpException(exception.id, input);
      await createIpException(input);
    },
  });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<IpExceptionInput, IpExceptionInput>({
    schema: ipExceptionSchema,
    defaultValues: {
      range: exception ? displayRange(exception.range) : "",
      description: exception?.description ?? "",
    },
    onSubmit: async (input) => {
      await mutateAsync(input);
      onSaved(displayRange(input.range));
    },
    fieldByErrorKey: {
      [ErrorKey.SECURITY.EXCEPTION_ALREADY_EXISTS]: "range",
      [ErrorKey.SECURITY.EXCEPTION_OWN_ACCESS]: "range",
    },
  });
  const range = useWatch({ control: form.control, name: "range" });

  return (
    <FormDialog
      title={exception ? t("exception.edit") : t("exception.create")}
      eyebrow={screenTitle}
      onSubmit={submit}
      isPending={isPending}
      alertMessage={alertMessage}
      className="grid gap-3.5"
      onClose={onClose}
    >
      <IpRangeField registration={form.register("range")} value={range} error={errorOf("range")} />
      <Field label={t("field.description")} error={errorOf("description")}>
        {(control) => (
          <TextInput
            {...control}
            {...form.register("description")}
            placeholder={t("exception.descriptionPlaceholder")}
            maxLength={ACCESS_NOTE_MAX_LENGTH}
          />
        )}
      </Field>
    </FormDialog>
  );
}
