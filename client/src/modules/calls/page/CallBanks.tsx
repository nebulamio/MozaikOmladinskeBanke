import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import type { PublicCallDetails } from "@shared/api/callContract";
import { foldText } from "@shared/text/foldText";
import { INPUT_STYLE } from "../../../components/form/inputStyles";
import { preventEnterSubmit } from "../../../components/form/preventEnterSubmit";
import { SearchIcon } from "../../../components/ui/icons";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useIsEditing } from "../../public-pages/editor/PageContentContext";
import { BankCard } from "./BankCard";
import { BanksMosaic } from "./BanksMosaic";
import { BANKS_SECTION_ID } from "./callPage.const";
import { FULL_WIDTH_STYLE } from "../../../components/ui/fullWidthStyle";
import { ON_NAVY_FOCUS_STYLE, SECTION_TITLE_STYLE } from "./callPageStyles";
import { LockedNotice } from "./LockedNotice";

/** Kao pretraga u listama: bez razlike u velikim slovima i kvačicama. */
const normalize = (text: string) => foldText(text.trim());

/** Banke poziva na tamnoplavoj traci, s pretragom po nazivu. Poziv bez banaka nema ovaj dio. */
export function CallBanks({ call }: { call: PublicCallDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_PAGE);
  const { t: tBanks } = useTranslation(I18N_NAMESPACE.BANKS);
  const isEditing = useIsEditing();
  const titleId = useId();
  const [search, setSearch] = useState("");
  if (call.banks.length === 0) return null;

  const banks = call.banks.map((bank) => ({ ...bank, name: tBanks("name", { place: bank.place }) }));
  const shown = banks.filter(({ name }) => normalize(name).includes(normalize(search)));

  return (
    <section
      id={BANKS_SECTION_ID}
      aria-labelledby={titleId}
      className={`${FULL_WIDTH_STYLE} py-12 text-on-brand before:bg-navy`}
    >
      {isEditing && <LockedNotice />}
      <BanksMosaic />
      <h2 id={titleId} className={SECTION_TITLE_STYLE}>
        {t(`banks.title.${call.grantType}`)}
      </h2>
      <p className="mt-3.5 max-w-page text-lg text-on-navy">{t(`banks.lead.${call.grantType}`)}</p>
      <div className="relative my-5.5 max-w-form">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={search}
          aria-label={t("banks.search")}
          placeholder={t("banks.search")}
          onChange={(event) => setSearch(event.target.value)}
          // U uređivanju je cijela stranica forma.
          onKeyDown={preventEnterSubmit}
          className={`${INPUT_STYLE} pl-9 ${ON_NAVY_FOCUS_STYLE}`}
        />
      </div>
      <p role="status" className="text-on-navy not-empty:mb-3">
        {normalize(search) !== "" && (shown.length > 0 ? t("banks.found", { shown: shown.length, total: banks.length }) : t("banks.none"))}
      </p>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(15.5rem,100%),1fr))] gap-3">
        {shown.map((bank) => (
          <BankCard
            key={bank.id}
            name={bank.name}
            place={bank.place}
            logo={bank.logo}
            budget={bank.budget}
            grantType={call.grantType}
            isAcceptingApplications={call.isAcceptingApplications}
          />
        ))}
      </ul>
    </section>
  );
}
