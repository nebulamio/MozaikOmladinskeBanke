import type { UseFormRegisterReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { TEAM_ROLE, type TeamRole } from "@shared/constants/teamRole.const";
import { Field } from "../../../../components/form/Field";
import { SelectInput } from "../../../../components/form/SelectInput";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";

const TEAM_ROLES = Object.values(TEAM_ROLE);

interface TeamRoleFieldProps {
  field: UseFormRegisterReturn;
  error?: string;
  /** Uloga koju osoba već ima te godine; druga se tada ne može izabrati. */
  heldRole: TeamRole | undefined;
}

export function TeamRoleField({ field, error, heldRole }: TeamRoleFieldProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  return (
    <Field
      label={t("team.role")}
      error={error}
      description={heldRole && <p className="text-hint text-muted">{t("team.roleHeld")}</p>}
    >
      {(control) => (
        <SelectInput
          {...control}
          {...field}
          aria-label={undefined}
          placeholder={t("team.selectRole")}
          options={(heldRole ? [heldRole] : TEAM_ROLES).map((role) => ({ value: role, label: t(`teamRole.${role}`) }))}
        />
      )}
    </Field>
  );
}
