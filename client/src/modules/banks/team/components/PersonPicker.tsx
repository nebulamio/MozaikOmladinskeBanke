import { useId, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { BankPerson } from "@shared/api/bankContract";
import { SEARCH_MAX_LENGTH } from "@shared/constants/list.const";
import { queryKeys } from "../../../../api/queryKeys";
import type { FieldControlProps } from "../../../../components/form/Field";
import { INPUT_STYLE } from "../../../../components/form/inputStyles";
import { useDelayedText } from "../../../../components/form/useDelayedText";
import { BUTTON_STYLE } from "../../../../components/ui/buttonStyles";
import { LoadError } from "../../../../components/ui/LoadError";
import { I18N_NAMESPACE } from "../../../../i18n/namespaces";
import { fullName } from "../../../access/fullName";
import { PersonCell } from "../../../access/PersonCell";
import { fetchTeamCandidates } from "../bankTeam.api";

const SEARCH_MIN_LENGTH = 2;
const MAX_RESULTS = 10;

interface PersonPickerProps {
  control: FieldControlProps;
  /** Element na koji forma vraća fokus kad je polje neispravno. */
  focusRef: (element: HTMLElement | null) => void;
  year: number;
  /** Zašto se osoba ne može izabrati; ostaje u rezultatima, da se zna da je pronađena. */
  blockedReason: (person: BankPerson) => string | undefined;
  person: BankPerson | null;
  onChange: (person: BankPerson | null) => void;
}

/** Osoba se traži po imenu, prezimenu ili emailu, pa se bira iz rezultata. */
export function PersonPicker({ control, focusRef, year, blockedReason, person, onChange }: PersonPickerProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  // Kad se polje i dugme zamijene poslije izbora, fokus prelazi na ono što je ostalo.
  const wasUsed = useRef(false);

  function change(next: BankPerson | null): void {
    wasUsed.current = true;
    onChange(next);
  }

  if (!person) {
    return (
      <PersonSearch
        control={control}
        focusRef={focusRef}
        year={year}
        blockedReason={blockedReason}
        hasFocus={wasUsed.current}
        onPick={change}
      />
    );
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-field border border-field px-3 py-2">
      <PersonCell person={person} />
      <button
        // Bez `id` polja: klik na naziv „Osoba“ bi inače poništio izbor.
        aria-describedby={control["aria-describedby"]}
        ref={focusRef}
        type="button"
        autoFocus
        aria-label={t("team.changePerson", { name: fullName(person) })}
        onClick={() => change(null)}
        className={BUTTON_STYLE.secondary}
      >
        {t("team.change")}
      </button>
    </div>
  );
}

interface PersonSearchProps extends Omit<PersonPickerProps, "person" | "onChange"> {
  hasFocus: boolean;
  onPick: (person: BankPerson) => void;
}

function PersonSearch({ control, focusRef, year, blockedReason, hasFocus, onPick }: PersonSearchProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const { t: tCommon } = useTranslation();
  const [q, setQ] = useState("");
  const search = useDelayedText(setQ);
  const reasonId = useId();
  const query = { year, q, pageSize: MAX_RESULTS };
  const isSearching = q.length >= SEARCH_MIN_LENGTH;
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.bankTeam.candidateList(query),
    queryFn: () => fetchTeamCandidates(query),
    enabled: isSearching,
    placeholderData: keepPreviousData,
  });
  const found = isSearching ? data : undefined;
  const people = found?.items ?? [];

  return (
    <div>
      <input
        {...control}
        ref={focusRef}
        type="search"
        autoComplete="off"
        autoFocus={hasFocus}
        aria-required="true"
        placeholder={t("people.search")}
        maxLength={SEARCH_MAX_LENGTH}
        onKeyDown={(event) => {
          // Enter ovdje traži osobu, a ne šalje formu.
          if (event.key === "Enter") event.preventDefault();
          // Prvi Escape briše tekst, a tek sljedeći zatvara panel.
          if (event.key === "Escape" && event.currentTarget.value !== "") {
            event.preventDefault();
            event.currentTarget.value = "";
            search("");
          }
        }}
        onChange={(event) => search(event.target.value)}
        className={INPUT_STYLE}
      />
      {isSearching && error && <LoadError error={error} onRetry={() => void refetch()} />}
      <p role="status" className={found ? "mt-1.5 text-hint text-muted" : "sr-only"}>
        {found &&
          (people.length === 0
            ? tCommon("list.empty")
            : t(found.total > MAX_RESULTS ? "team.foundMore" : "team.found", { count: people.length }))}
      </p>
      {people.length > 0 && (
        <ul className="mt-1 max-h-72 divide-y divide-soft overflow-y-auto rounded-field border border-divider">
          {people.map((person) => {
            const reason = blockedReason(person);
            return (
              <li key={person.id}>
                <button
                  type="button"
                  aria-disabled={reason !== undefined}
                  aria-describedby={reason && `${reasonId}-${person.id}`}
                  onClick={() => reason === undefined && onPick(person)}
                  className="min-h-touch w-full px-3 py-2 text-left -outline-offset-2 not-aria-disabled:hover:bg-row aria-disabled:cursor-not-allowed"
                >
                  <PersonCell person={person} />
                </button>
                {reason && (
                  <p id={`${reasonId}-${person.id}`} className="px-3 pb-2 text-hint text-muted">
                    {reason}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
