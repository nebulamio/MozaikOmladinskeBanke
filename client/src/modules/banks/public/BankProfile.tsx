import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { PublicBankDetails } from "@shared/api/bankContract";
import { PILL_STYLE } from "../../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { BankHeader } from "./BankHeader";
import { BankYearSections } from "./BankYearSections";

/** Stranica banke: zaglavlje i podaci izabrane godine; na početku je izabrana najnovija. */
export function BankProfile({ bank }: { bank: PublicBankDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_BANKS);
  const [year, setYear] = useState(bank.years[0]);

  return (
    <div className="mx-auto w-full max-w-screen">
      <BankHeader bank={bank} />
      {year === undefined ? (
        <p className="my-6 rounded-panel border border-divider bg-card p-6 text-base">{t("noYears")}</p>
      ) : (
        <>
          <div role="group" aria-label={t("year")} className="flex flex-wrap items-center gap-2 py-5">
            <span aria-hidden="true" className="mr-1 font-semibold">
              {t("year")}
            </span>
            {bank.years.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={item === year}
                onClick={() => setYear(item)}
                className={`${PILL_STYLE} not-aria-pressed:not-hover:bg-card`}
              >
                {item}
              </button>
            ))}
          </div>
          <BankYearSections bank={bank} year={year} />
        </>
      )}
    </div>
  );
}
