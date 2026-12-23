import { useId } from "react";
import { useTranslation } from "react-i18next";
import type { BankOption, TeamAssignment } from "@shared/api/bankContract";
import { Checkbox } from "../../../components/form/Checkbox";
import { TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { SectionTitle } from "../../../components/ui/SectionTitle";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { TeamRoleTag } from "../../banks/team/components/TeamRoleTag";

interface BankPickerProps {
  banks: readonly BankOption[];
  /** Uz banku se vidi i uloga koju osoba tamo već ima. */
  team: readonly TeamAssignment[];
  selectedIds: readonly number[];
  onChange: (bankIds: number[]) => void;
}

export function BankPicker({ banks, team, selectedIds, onChange }: BankPickerProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USER_BANKS);
  const titleId = useId();
  const roleOf = new Map(team.map(({ bankId, teamRole }) => [bankId, teamRole]));
  const isAll = selectedIds.length === banks.length;

  if (banks.length === 0) return <p className="text-muted">{t("picker.empty")}</p>;
  return (
    <section role="group" aria-labelledby={titleId}>
      <div id={titleId}>
        <SectionTitle>{t("picker.title")}</SectionTitle>
      </div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4">
        <p role="status" className="text-muted">
          {t("picker.selected", { count: selectedIds.length, total: banks.length })}
        </p>
        <button type="button" onClick={() => onChange(isAll ? [] : banks.map(({ id }) => id))} className={TEXT_LINK_STYLE}>
          {t(isAll ? "picker.clearAll" : "picker.selectAll")}
        </button>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {banks.map(({ id, place }) => {
          const teamRole = roleOf.get(id);
          return (
            <li key={id}>
              <label className="flex h-full min-h-touch cursor-pointer items-center gap-2.5 rounded-field border border-divider px-3 py-1.5 has-checked:border-brand has-checked:bg-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
                <Checkbox
                  checked={selectedIds.includes(id)}
                  onChange={(event) =>
                    onChange(event.target.checked ? [...selectedIds, id] : selectedIds.filter((selected) => selected !== id))
                  }
                />
                <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <span className="wrap-anywhere">{place}</span>
                  {teamRole && (
                    <span className="flex flex-wrap items-center gap-x-1.5 text-hint text-muted">
                      {t("picker.fromTeam")}:
                      <TeamRoleTag role={teamRole} />
                    </span>
                  )}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
