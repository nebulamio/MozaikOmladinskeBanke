import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { BlockedEmailDomainCreated } from "@shared/api/securityContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { ACCESS_NOTE_MAX_LENGTH } from "@shared/constants/ipAccess.const";
import { blockedEmailDomainSchema, type BlockedEmailDomainInput } from "@shared/validation/security.schema";
import { Field } from "../../../components/form/Field";
import { FormDialog } from "../../../components/form/FormDialog";
import { TextInput } from "../../../components/form/TextInput";
import { useApiForm } from "../../../components/form/useApiForm";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useScreenTexts } from "../../access/useScreenTexts";
import { blockEmailDomain } from "../security.api";

interface BlockDomainDialogProps {
  onSaved: (created: BlockedEmailDomainCreated) => void;
  onClose: () => void;
}

export function BlockDomainDialog({ onSaved, onClose }: BlockDomainDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const { title: screenTitle } = useScreenTexts(SCREEN.SECURITY_RESTRICTIONS);
  const { mutateAsync } = useMutation({ mutationFn: blockEmailDomain });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<BlockedEmailDomainInput, BlockedEmailDomainInput>({
    schema: blockedEmailDomainSchema,
    defaultValues: { domain: "", reason: "" },
    onSubmit: async (input) => onSaved(await mutateAsync(input)),
    fieldByErrorKey: { [ErrorKey.SECURITY.DOMAIN_ALREADY_BLOCKED]: "domain" },
  });

  return (
    <FormDialog
      title={t("domain.create")}
      eyebrow={screenTitle}
      onSubmit={submit}
      isPending={isPending}
      alertMessage={alertMessage}
      className="grid gap-3.5"
      onClose={onClose}
    >
      <Field label={t("field.domain")} error={errorOf("domain")}>
        {(control) => (
          <TextInput
            {...control}
            {...form.register("domain")}
            placeholder={t("domain.placeholder")}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
        )}
      </Field>
      <Field label={t("field.reason")} error={errorOf("reason")} isRequired={false}>
        {(control) => (
          <TextInput
            {...control}
            {...form.register("reason")}
            aria-required={undefined}
            placeholder={t("domain.defaultReason")}
            maxLength={ACCESS_NOTE_MAX_LENGTH}
          />
        )}
      </Field>
    </FormDialog>
  );
}
