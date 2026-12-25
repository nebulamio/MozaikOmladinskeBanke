import { useId } from "react";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { PublicBankDetails } from "@shared/api/bankContract";
import { bankPath } from "@shared/constants/bank.const";
import { SCREEN_ROUTE } from "../../../app/clientRoutes.const";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { PencilIcon } from "../../../components/ui/icons";
import { PageTitle } from "../../../components/ui/PageTitle";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { ShareButton } from "../../public-pages/content/SharePageButton";
import { BankLogo } from "./BankLogo";

/** Logo, naziv i adresa banke, dijeljenje i, uz pravo, prelazak na uređivanje. */
export function BankHeader({ bank: { slug, place, logo, address } }: { bank: PublicBankDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_BANKS);
  const { t: tBanks } = useTranslation(I18N_NAMESPACE.BANKS);
  const { t: tCommon } = useTranslation();
  const canEdit = useCan(ACTION.BANKS_EDIT);
  const titleId = useId();
  const name = tBanks("name", { place });

  return (
    <div className="rounded-shell bg-navy p-5 text-on-brand sm:p-10">
      <div className="flex flex-wrap items-center gap-x-7 gap-y-5">
        <BankLogo logo={logo} place={place} size="large" />
        <div className="min-w-0 flex-1 basis-60">
          <PageTitle id={titleId} title={name} className="text-3xl leading-tight tracking-tight text-balance sm:text-display" />
          {address && <p className="mt-2 text-lg wrap-anywhere text-on-navy">{address}</p>}
        </div>
      </div>
      {/* Uska lijeva kolona čuva mjesto: „Podijeli“ ide preko cijele širine, da njegova kartica na mobitelu ima gdje stati. */}
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)_8rem] items-end text-ink">
        {canEdit && (
          <a
            href={SCREEN_ROUTE[SCREEN.BANKS]}
            target="_blank"
            rel="noopener"
            className={`z-5 col-start-1 row-start-1 justify-self-start ${BUTTON_STYLE.accent}`}
          >
            <PencilIcon />
            {t("edit")}
            <span className="sr-only"> ({tCommon("link.newTab")})</span>
          </a>
        )}
        <div className="col-span-full row-start-1 min-w-0">
          <ShareButton path={bankPath(slug)} title={name} />
        </div>
      </div>
    </div>
  );
}
