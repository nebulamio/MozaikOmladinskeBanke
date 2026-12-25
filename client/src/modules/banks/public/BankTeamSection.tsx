import { useId } from "react";
import { useTranslation } from "react-i18next";
import type { PublicBankTeamMember } from "@shared/api/bankContract";
import { Avatar } from "../../../components/ui/Avatar";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fullName } from "../../access/fullName";
import { BAND_STYLE, SECTION_TITLE_STYLE } from "./bankPageStyles";

/** Tim banke u izabranoj godini: inicijali, ime i uloga. */
export function BankTeamSection({ team, year }: { team: PublicBankTeamMember[]; year: number }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_BANKS);
  const { t: tBanks } = useTranslation(I18N_NAMESPACE.BANKS);
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={`${BAND_STYLE} before:bg-card`}>
      <h2 id={titleId} className={SECTION_TITLE_STYLE}>
        {t("team.title")}
      </h2>
      {team.length === 0 ? (
        <p className="text-base text-muted">{t("team.empty", { year })}</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(17rem,100%),1fr))] gap-3">
          {team.map((member, index) => (
            // Javni odgovor nema ID osobe, a u timu mogu biti dvije istog imena; redoslijed je uvijek isti.
            <li key={index} className="flex items-center gap-3 rounded-panel border border-divider p-4">
              <Avatar firstName={member.firstName} lastName={member.lastName} />
              <div className="min-w-0">
                <p className="text-base font-semibold wrap-anywhere">{fullName(member)}</p>
                <p className="text-sm text-muted">{tBanks(`teamRole.${member.teamRole}`)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
