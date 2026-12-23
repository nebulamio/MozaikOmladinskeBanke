import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import type { BankOption, BankPerson } from "@shared/api/bankContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { bankTeamMemberSchema } from "@shared/validation/bankTeam.schema";
import { Field } from "../../../../components/form/Field";
import { SelectInput } from "../../../../components/form/SelectInput";
import { useApiForm } from "../../../../components/form/useApiForm";
import { Alert } from "../../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";
import { fullName } from "../../../access/fullName";
import { useAddTeamMember } from "../useBankTeam";
import { TeamRoleField } from "./TeamRoleField";

/** Banka ide u adresu zahtjeva, a uloga se provjerava istom shemom kao na serveru. */
const addBankSchema = bankTeamMemberSchema
  .pick({ teamRole: true })
  .extend({ bankId: z.string().min(1, { error: ErrorKey.VALIDATION.BANK_REQUIRED }) });

interface AddBankFormProps {
  person: BankPerson;
  year: number;
  /** Banke koje se mogu izabrati. */
  banks: readonly BankOption[];
  /** `null` briše poruku o prethodnoj izmjeni. */
  onMessage: (message: string | null) => void;
}

/** Nova banka za osobu; ko već ima ulogu te godine, u novoj banci dobija istu. */
export function AddBankForm({ person, year, banks, onMessage }: AddBankFormProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const addMember = useAddTeamMember();
  const heldRole = person.assignments[0]?.teamRole;
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm({
    schema: addBankSchema,
    defaultValues: { bankId: "", teamRole: heldRole },
    fieldByErrorKey: {
      [ErrorKey.BANK_TEAM.ALREADY_MEMBER]: "bankId",
      [ErrorKey.BANK_TEAM.ONE_BANK_ROLE]: "bankId",
      [ErrorKey.BANK.YEAR_NOT_FOUND]: "bankId",
      [ErrorKey.BANK_TEAM.ROLE_CONFLICT]: "teamRole",
    },
    onSubmit: async ({ bankId, teamRole }) => {
      onMessage(null);
      await addMember({ ref: { id: Number(bankId), year }, member: { userId: person.id, teamRole } });
      form.reset({ bankId: "", teamRole });
      const place = banks.find(({ id }) => String(id) === bankId)?.place ?? "";
      onMessage(t("team.added", { person: fullName(person), bank: t("name", { place }) }));
    },
  });

  // Ulogu je u međuvremenu mogla dodijeliti druga osoba; tada se nudi samo ona.
  const { setValue } = form;
  useEffect(() => {
    if (heldRole) setValue("teamRole", heldRole);
  }, [heldRole, setValue]);

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="mb-5 rounded-field border border-divider bg-row p-3.5">
      <Alert tone="error">{alertMessage}</Alert>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label={t("team.bank")} error={errorOf("bankId")}>
          {(control) => (
            <SelectInput
              {...control}
              {...form.register("bankId")}
              aria-label={undefined}
              placeholder={t("team.selectBank")}
              options={banks.map(({ id, place }) => ({ value: String(id), label: t("name", { place }) }))}
            />
          )}
        </Field>
        <TeamRoleField field={form.register("teamRole")} error={errorOf("teamRole")} heldRole={heldRole} />
      </div>
      <button type="submit" aria-disabled={isPending} aria-busy={isPending} className={`${BUTTON_STYLE.primary} mt-3 max-sm:w-full`}>
        {t("team.add")}
      </button>
    </form>
  );
}
