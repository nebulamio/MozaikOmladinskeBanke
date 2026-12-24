import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { PUBLIC_PAGE } from "@shared/constants/publicPage.const";
import { EMPTY_PAGE_SEO } from "@shared/validation/pageSeo.schema";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { CookieSettingsButton } from "../cookie-consent/CookieSettingsButton";
import { BlockZone, type BlockZoneInset } from "../public-pages/blocks/BlockZone";
import { BlockPageTitle } from "../public-pages/content/BlockPageTitle";
import { PageTitleSection } from "../public-pages/content/HeadingLevel";
import { EditablePage } from "../public-pages/editor/EditablePage";
import { BankLogos } from "./BankLogos";
import { BANK_LOGOS_AFTER_BLOCK_ID, COOKIE_SETTINGS_AFTER_BLOCK_ID, type LegalPageKey } from "./legalPages.const";

/** Dio stranice koji se ne uređuje. */
const INSET: Partial<Record<LegalPageKey, BlockZoneInset>> = {
  [PUBLIC_PAGE.PAYMENT_SECURITY]: { afterBlockId: BANK_LOGOS_AFTER_BLOCK_ID, content: <BankLogos /> },
  [PUBLIC_PAGE.PRIVACY_POLICY]: { afterBlockId: COOKIE_SETTINGS_AFTER_BLOCK_ID, content: <CookieSettingsButton /> },
};

/** Pravna stranica; svi je čitaju, a osoba s pravom je na istoj adresi i uređuje. */
export function LegalPage({ pageKey }: { pageKey: LegalPageKey }) {
  const { t } = useTranslation([I18N_NAMESPACE.LEGAL, I18N_NAMESPACE.PUBLIC_PAGES]);
  const defaultContent = useMemo(() => ({ ...t(pageKey, { returnObjects: true }), seo: EMPTY_PAGE_SEO }), [t, pageKey]);

  return (
    <div className="mx-auto w-full max-w-page">
      <EditablePage pageKey={pageKey} defaultContent={defaultContent}>
        <BlockPageTitle fallback={t(`page.${pageKey}`, { ns: I18N_NAMESPACE.PUBLIC_PAGES })} />
        <div className="rounded-panel border border-divider bg-card p-5 leading-relaxed shadow-panel sm:p-8">
          <PageTitleSection>
            <BlockZone name="blocks" inset={INSET[pageKey]} />
          </PageTitleSection>
        </div>
      </EditablePage>
    </div>
  );
}
