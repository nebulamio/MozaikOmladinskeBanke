import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { BankPerson } from "@shared/api/bankContract";
import { BANK_STATUS } from "@shared/constants/bank.const";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { isOneBankRole } from "@shared/constants/teamRole.const";
import { queryKeys } from "../../../../api/queryKeys";
import { Alert } from "../../../../components/ui/Alert";
import { Detail, DetailList } from "../../../../components/ui/DetailList";
import { Dialog } from "../../../../components/ui/Dialog";
import { LoadError } from "../../../../components/ui/LoadError";
import { LoadingState } from "../../../../components/ui/LoadingState";
import { getErrorMessage } from "../../../../i18n/errorMessage";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";
import { fullName } from "../../../access/fullName";
import { useCan } from "../../../access/useMyAccess";
import { useScreenTexts } from "../../../access/useScreenTexts";
import { useCurrentUser } from "../../../auth/useCurrentUser";
import { fetchBankPerson } from "../bankTeam.api";
import { useBankOptions } from "../useBankTeam";
import { AddBankForm } from "./AddBankForm";
import { TeamList } from "./TeamList";
import { TeamSection } from "./TeamSection";

interface BankPersonDialogProps {
  person: BankPerson;
  year: number;
  onClose: () => void;
}

/** Panel osobe: uloga i banke u jednoj godini. */
export function BankPersonDialog({ person, year, onClose }: BankPersonDialogProps) {
  const { title: screenTitle } = useScreenTexts(SCREEN.BANK_PEOPLE);
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.bankTeam.person(person.id, year),
    queryFn: () => fetchBankPerson(person.id, year),
  });
  return (
    <Dialog title={fullName(person)} eyebrow={`${screenTitle} · ${person.email}`} layout="panel" onClose={onClose}>
      {/* Greška ima prednost: osobe možda više nema, a stari podaci bi i dalje nudili izmjene. */}
      {error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : data ? (
        <PersonBanks person={data} year={year} />
      ) : (
        <LoadingState />
      )}
    </Dialog>
  );
}

function PersonBanks({ person, year }: { person: BankPerson; year: number }) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const { t: tCommon } = useTranslation();
  const canAssign = useCan(ACTION.BANK_PEOPLE_ASSIGN);
  const { data: me } = useCurrentUser();
  const [message, setMessage] = useState<string | null>(null);
  const { assignments } = person;
  const heldRole = assignments[0]?.teamRole;
  // Vlastitu dodjelu niko ne mijenja.
  const canEdit = canAssign && person.id !== me?.id;

  return (
    <>
      <Alert tone="success">{message}</Alert>
      <div className="mb-5">
        <DetailList>
          <Detail label={t("filter.year")}>{year}</Detail>
          <Detail label={t("team.role")}>{heldRole ? t(`teamRole.${heldRole}`) : tCommon("list.none")}</Detail>
        </DetailList>
      </div>
      {canEdit &&
        (!person.isActive ? (
          <Note text={getErrorMessage(ErrorKey.BANK_TEAM.PERSON_NOT_ACTIVE)} />
        ) : heldRole && isOneBankRole(heldRole) ? (
          <Note text={t("team.oneBankOnly")} />
        ) : (
          <AddBank person={person} year={year} onMessage={setMessage} />
        ))}
      <TeamSection title={t("people.banks", { year })} onRemoved={setMessage}>
        {(askToRemove) =>
          assignments.length === 0 ? (
            <p className="text-muted">{t("people.noBanks")}</p>
          ) : (
            <TeamList
              items={assignments.map(({ bankId, place, teamRole }) => ({
                id: bankId,
                content: <p className="font-semibold wrap-anywhere">{t("name", { place })}</p>,
                teamRole,
                remove: canEdit
                  ? {
                      label: t("team.remove", { name: t("name", { place }) }),
                      onClick: () =>
                        askToRemove({ userId: person.id, personName: fullName(person), bankId, place, year, teamRole }),
                    }
                  : undefined,
              }))}
            />
          )
        }
      </TeamSection>
    </>
  );
}

/** Stoji umjesto forme; kad je forma upravo nestala, preuzima njen fokus. */
function Note({ text }: { text: string }) {
  const note = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (document.activeElement === document.body) note.current?.focus();
  }, []);
  return (
    <p ref={note} tabIndex={-1} className="mb-5 text-muted">
      {text}
    </p>
  );
}

interface AddBankProps {
  person: BankPerson;
  year: number;
  onMessage: (message: string | null) => void;
}

function AddBank({ person, year, onMessage }: AddBankProps) {
  const { data, error, refetch } = useBankOptions(year);
  if (!data) return error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />;
  // Kao u starom sistemu: ovdje se nude samo aktivne banke, a u ostale se osoba dodaje na kartici Tim.
  const banks = data.filter(
    ({ id, status }) => status === BANK_STATUS.ACTIVE && !person.assignments.some(({ bankId }) => bankId === id),
  );
  return <AddBankForm person={person} year={year} banks={banks} onMessage={onMessage} />;
}
