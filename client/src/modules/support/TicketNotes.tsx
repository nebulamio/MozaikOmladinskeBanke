import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { SupportTicketDetails } from "@shared/api/supportContract";
import { SUPPORT_NOTES_MAX_LENGTH } from "@shared/constants/support.const";
import { ticketNotesSchema, type TicketNotesInput } from "@shared/validation/support.schema";
import { queryKeys } from "../../api/queryKeys";
import { Field } from "../../components/form/Field";
import { SubmitButton } from "../../components/form/SubmitButton";
import { TextArea } from "../../components/form/TextArea";
import { useApiForm } from "../../components/form/useApiForm";
import { Alert } from "../../components/ui/Alert";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { useCan } from "../access/useMyAccess";
import { saveTicketNotes } from "./support.api";

interface TicketNotesProps {
  ticket: SupportTicketDetails;
  /** Javlja prozoru da ima nesačuvanog teksta. */
  onDirtyChange: (isDirty: boolean) => void;
}

function NotesForm({ ticket, onDirtyChange }: TicketNotesProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const queryClient = useQueryClient();
  /** Verzija koju je ova osoba zadnju sačuvala; poruka o uspjehu važi dok je to i verzija na tiketu. */
  const [savedVersion, setSavedVersion] = useState<number | null>(null);
  /** Verzija teksta od kojeg je forma krenula; izmjenu nad starijim tekstom server odbija. */
  const baseVersion = useRef(ticket.notesVersion);
  // Kroz `useMutation`, da istekla sesija i oduzeto pravo odmah osvježe prijavu i spisak prava.
  const { mutateAsync: save } = useMutation({
    mutationFn: (input: TicketNotesInput) => saveTicketNotes(ticket.id, { ...input, version: baseVersion.current }),
  });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<TicketNotesInput, TicketNotesInput>({
    schema: ticketNotesSchema,
    defaultValues: { internalNotes: ticket.internalNotes ?? "" },
    onSubmit: async (input) => {
      const { notesVersion } = await save(input);
      // Sačuvani tekst postaje polazni, pa poruka o uspjehu stoji dok se on ponovo ne promijeni.
      baseVersion.current = notesVersion;
      form.reset(input);
      setSavedVersion(notesVersion);
      // Napomene i njihov zapis u historiji su samo u tiketu; lista i brojevi ostaju isti.
      await queryClient.invalidateQueries({ queryKey: queryKeys.support.details(ticket.id) });
    },
  });
  const { reset } = form;
  const { isDirty } = form.formState;
  useEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange]);
  // Tekst koji je sačuvala druga osoba postaje polazni samo dok ova nije počela pisati.
  // Samo novija verzija: odmah poslije čuvanja tiket u kešu je još stariji od forme.
  useEffect(() => {
    if (isDirty || ticket.notesVersion <= baseVersion.current) return;
    baseVersion.current = ticket.notesVersion;
    reset({ internalNotes: ticket.internalNotes ?? "" });
  }, [ticket.notesVersion, ticket.internalNotes, isDirty, reset]);
  const notes = useWatch({ control: form.control, name: "internalNotes" });

  return (
    <form noValidate onSubmit={(event) => void submit(event)}>
      <Alert tone="error">{alertMessage}</Alert>
      <Field
        label={t("field.notes")}
        isRequired={false}
        error={errorOf("internalNotes")}
        description={
          <p className="flex flex-wrap justify-between gap-x-4 text-hint text-muted">
            <span>{t("notes.hint")}</span>
            <span>{t("notes.length", { length: notes.length })}</span>
          </p>
        }
      >
        {(control) => (
          <TextArea
            {...control}
            maxLength={SUPPORT_NOTES_MAX_LENGTH}
            readOnly={isPending}
            placeholder={t("notes.placeholder")}
            {...form.register("internalNotes")}
          />
        )}
      </Field>
      <SubmitButton isPending={isPending}>{t("notes.save")}</SubmitButton>
      <div className="mt-3">
        <Alert tone="success">{savedVersion === ticket.notesVersion && !isDirty && t("notes.saved")}</Alert>
      </div>
    </form>
  );
}

/** Napomene vidi svako s ekrana; mijenja ih samo osoba s tom akcijom. */
export function TicketNotes({ ticket, onDirtyChange }: TicketNotesProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const canEdit = useCan(ACTION.SUPPORT_EDIT_NOTES);

  if (canEdit) return <NotesForm ticket={ticket} onDirtyChange={onDirtyChange} />;
  if (!ticket.internalNotes) return null;
  return (
    <section>
      <SectionTitle>{t("field.notes")}</SectionTitle>
      <p className="rounded-field border border-divider bg-row px-3.5 py-2.5 wrap-anywhere whitespace-pre-wrap">
        {ticket.internalNotes}
      </p>
    </section>
  );
}
