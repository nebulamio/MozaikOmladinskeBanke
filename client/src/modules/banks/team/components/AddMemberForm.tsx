import { useState } from "react";
import { useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import type { BankPerson } from "@shared/api/bankContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { bankTeamMemberSchema, type BankTeamMemberInput } from "@shared/validation/bankTeam.schema";
import { hasErrorKey } from "../../../../api/apiError";
import { Field } from "../../../../components/form/Field";
import { useApiForm } from "../../../../components/form/useApiForm";
import { Alert } from "../../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";
import { fullName } from "../../../access/fullName";
import { PersonPicker } from "./PersonPicker";
import { TeamRoleField } from "./TeamRoleField";

const EMPTY = { userId: undefined, teamRole: undefined };

interface AddMemberFormProps {
  year: number;
  blockedReason: (person: BankPerson) => string | undefined;
  onAdd: (member: BankTeamMemberInput, personName: string) => Promise<void>;
}

/** Nova osoba u timu; upisuje se odmah. */
export function AddMemberForm({ year, blockedReason, onAdd }: AddMemberFormProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const [person, setPerson] = useState<BankPerson | null>(null);
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm({
    schema: bankTeamMemberSchema,
    defaultValues: EMPTY,
    fieldByErrorKey: {
      [ErrorKey.BANK_TEAM.ALREADY_MEMBER]: "userId",
      [ErrorKey.BANK_TEAM.ONE_BANK_ROLE]: "userId",
      [ErrorKey.BANK_TEAM.PERSON_NOT_ACTIVE]: "userId",
      [ErrorKey.BANK_TEAM.ROLE_CONFLICT]: "teamRole",
    },
    onSubmit: async (member) => {
      if (!person) return;
      try {
        await onAdd(member, fullName(person));
      } catch (error) {
        // Uloga izabrane osobe više nije tačna, pa se osoba bira ponovo.
        if (hasErrorKey(error, ErrorKey.BANK_TEAM.ROLE_CONFLICT)) choose(null);
        throw error;
      }
      setPerson(null);
      // Prvo polje: `reset` zaboravi polja, a izbor na ekranu ostavi kakav jeste.
      form.resetField("teamRole");
      form.reset(EMPTY);
    },
  });
  const { field: userId } = useController({ control: form.control, name: "userId" });
  const heldRole = person?.assignments[0]?.teamRole;

  function choose(next: BankPerson | null): void {
    setPerson(next);
    form.clearErrors();
    userId.onChange(next?.id);
    const role = next?.assignments[0]?.teamRole;
    if (role) form.setValue("teamRole", role);
    // Uloga prethodno izabrane osobe ne prelazi na drugu.
    else if (heldRole) form.resetField("teamRole");
  }

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="mb-5 rounded-field border border-divider bg-row p-3.5">
      <Alert tone="error">{alertMessage}</Alert>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label={t("team.person")} error={errorOf("userId")}>
          {(control) => (
            <PersonPicker
              control={control}
              focusRef={userId.ref}
              year={year}
              blockedReason={blockedReason}
              person={person}
              onChange={choose}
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
