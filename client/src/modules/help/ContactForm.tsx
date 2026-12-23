import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { CurrentUser } from "@shared/api/authContract";
import {
  SUPPORT_FORM_FIELD,
  SUPPORT_MESSAGE_MAX_LENGTH,
  SUPPORT_SUBJECT_MAX_LENGTH,
  SUPPORT_TICKET_CATEGORY,
} from "@shared/constants/support.const";
import { EMAIL_MAX_LENGTH } from "@shared/constants/user.const";
import {
  supportTicketSchema,
  type SupportTicketFormValues,
  type SupportTicketInput,
} from "@shared/validation/support.schema";
import { Field } from "../../components/form/Field";
import { INPUT_STYLE } from "../../components/form/inputStyles";
import { SelectInput } from "../../components/form/SelectInput";
import { SubmitButton } from "../../components/form/SubmitButton";
import { TextArea } from "../../components/form/TextArea";
import { TextInput } from "../../components/form/TextInput";
import { useApiForm } from "../../components/form/useApiForm";
import { Alert } from "../../components/ui/Alert";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { AttachmentPicker } from "./AttachmentPicker";
import { sendSupportTicket } from "./help.api";

const MESSAGE_ROWS = 6;
const CATEGORIES = Object.values(SUPPORT_TICKET_CATEGORY);

function Hint({ children }: { children: string }) {
  return <p className="text-hint text-muted">{children}</p>;
}

/** Obrazac „Kontaktiraj nas“. Prijavljenoj osobi server uzima email računa, pa je polje zaključano. */
export function ContactForm({ user }: { user: CurrentUser | null }) {
  const { t } = useTranslation(I18N_NAMESPACE.HELP);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isSent, setIsSent] = useState(false);
  const honeypot = useRef<HTMLInputElement>(null);

  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<SupportTicketFormValues, SupportTicketInput>({
    schema: supportTicketSchema,
    defaultValues: { email: user?.email ?? "", category: "", subject: "", message: "" },
    onSubmit: async (input) => {
      await sendSupportTicket({ input, attachments, honeypot: honeypot.current?.value ?? "" });
      form.reset();
      setAttachments([]);
      setIsSent(true);
    },
  });

  return (
    <form
      noValidate
      onSubmit={(event) => {
        setIsSent(false);
        void submit(event);
      }}
      className="relative"
    >
      <Alert tone="error">{alertMessage}</Alert>
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={t("contact.email")}
            error={errorOf("email")}
            description={<Hint>{t(user ? "contact.emailLocked" : "contact.emailHint")}</Hint>}
          >
            {(field) => (
              <TextInput
                {...field}
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                maxLength={EMAIL_MAX_LENGTH}
                readOnly={user !== null}
                className={`${INPUT_STYLE} read-only:bg-soft`}
                {...form.register("email")}
              />
            )}
          </Field>
          <Field label={t("contact.category")} error={errorOf("category")} isRequired={false}>
            {(field) => (
              <SelectInput
                {...field}
                aria-label={undefined}
                aria-required={false}
                placeholder={t("contact.categoryNone")}
                options={CATEGORIES.map((category) => ({ value: category, label: t(`category.${category}`) }))}
                {...form.register("category")}
              />
            )}
          </Field>
        </div>
        <Field label={t("contact.subject")} error={errorOf("subject")}>
          {(field) => <TextInput {...field} maxLength={SUPPORT_SUBJECT_MAX_LENGTH} {...form.register("subject")} />}
        </Field>
        <Field label={t("contact.message")} error={errorOf("message")}>
          {(field) => (
            <TextArea
              {...field}
              rows={MESSAGE_ROWS}
              aria-required="true"
              maxLength={SUPPORT_MESSAGE_MAX_LENGTH}
              {...form.register("message")}
            />
          )}
        </Field>
        <AttachmentPicker files={attachments} onChange={setAttachments} />
      </div>

      {/* Skriveno polje: ljudi ga ne vide i ostavljaju prazno, botovi ga popune. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          {t("contact.honeypot")}
          {/* Upravitelji lozinki (1Password, LastPass) ga preskaču. */}
          <input
            ref={honeypot}
            type="text"
            name={SUPPORT_FORM_FIELD.HONEYPOT}
            tabIndex={-1}
            autoComplete="off"
            data-1p-ignore
            data-lpignore="true"
          />
        </label>
      </div>

      <SubmitButton isPending={isPending}>{t("contact.submit")}</SubmitButton>
      {/* Uz dugme: na vrhu duge forme potvrda bi na mobitelu ostala van ekrana. */}
      <div className="mt-4">
        <Alert tone="success">{isSent && t("contact.sent")}</Alert>
      </div>
    </form>
  );
}
