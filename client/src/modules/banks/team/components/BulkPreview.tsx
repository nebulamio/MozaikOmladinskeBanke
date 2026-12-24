import { useTranslation } from "react-i18next";
import type { BankPerson } from "@shared/api/bankContract";
import type { ErrorKeyValue } from "@shared/constants/errorKeys.const";
import type { TeamRole } from "@shared/constants/teamRole.const";
import { SectionTitle } from "../../../../components/ui/SectionTitle";
import { getErrorMessage } from "../../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";
import { fullName } from "../../../access/fullName";
import { TeamRoleTag } from "./TeamRoleTag";

export interface PreviewRow {
  person: BankPerson;
  /** Uloga koju osoba dobija ili gubi. */
  teamRole: TeamRole | undefined;
  changedBankIds: readonly number[];
  skipped: readonly { bankId: number; reason: ErrorKeyValue }[];
}

interface BulkPreviewProps {
  rows: readonly PreviewRow[];
  isRemoving: boolean;
  placeOf: (bankId: number) => string;
}

/** Šta će se desiti svakoj osobi, prije čuvanja. */
export function BulkPreview({ rows, isRemoving, placeOf }: BulkPreviewProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const places = (bankIds: readonly number[]) => bankIds.map(placeOf).join(", ");
  return (
    <section>
      <SectionTitle>{t("bulk.preview")}</SectionTitle>
      <ul className="divide-y divide-soft rounded-field border border-divider">
        {rows.map(({ person, teamRole, changedBankIds, skipped }) => (
          <li key={person.id} className="px-3 py-2.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-semibold wrap-anywhere">{fullName(person)}</span>
              {teamRole && <TeamRoleTag role={teamRole} />}
            </div>
            {changedBankIds.length > 0 && (
              <p className={`text-hint ${isRemoving ? "text-danger" : "text-success"}`}>
                {t(isRemoving ? "bulk.willRemove" : "bulk.willAdd", { banks: places(changedBankIds) })}
              </p>
            )}
            {[...new Set(skipped.map(({ reason }) => reason))].map((reason) => (
              <p key={reason} className="text-hint text-muted">
                {t("bulk.skipped", {
                  banks: places(skipped.filter((item) => item.reason === reason).map(({ bankId }) => bankId)),
                  reason: getErrorMessage(reason),
                })}
              </p>
            ))}
            {changedBankIds.length === 0 && skipped.length === 0 && (
              <p className="text-hint text-muted">{t("bulk.noChange")}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
