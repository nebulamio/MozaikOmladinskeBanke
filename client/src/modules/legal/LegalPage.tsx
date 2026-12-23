import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { APP_NAME } from "@shared/constants/app.const";
import { BLOCK_TYPE } from "@shared/constants/pageBlock.const";
import { PUBLIC_PAGE } from "@shared/constants/publicPage.const";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { BlockZone, type BlockZoneInset } from "../public-pages/blocks/BlockZone";
import { PageTitleSection } from "../public-pages/content/HeadingLevel";
import { EditablePage } from "../public-pages/editor/EditablePage";
import { usePageValue } from "../public-pages/editor/PageContentContext";
import { BankLogos } from "./BankLogos";
import { BANK_LOGOS_AFTER_BLOCK_ID, type LegalPageKey } from "./legalPages.const";

/** Dio stranice koji se ne uređuje. */
const INSET: Partial<Record<LegalPageKey, BlockZoneInset>> = {
  [PUBLIC_PAGE.PAYMENT_SECURITY]: { afterBlockId: BANK_LOGOS_AFTER_BLOCK_ID, content: <BankLogos /> },
};

/** Naslov kartice preglednika prati naslov na stranici. */
function DocumentTitle({ fallback }: { fallback: string }) {
  const blocks = usePageValue<PageBlock[]>("blocks");
  const [heading] = blocks.flatMap(({ type, data, isHidden }) => (type === BLOCK_TYPE.HEADING && !isHidden ? [data.text] : []));
  const title = heading || fallback;
  useEffect(() => {
    document.title = `${title} | ${APP_NAME}`;
  }, [title]);
  return null;
}

/** Pravna stranica; svi je čitaju, a osoba s pravom je na istoj adresi i uređuje. */
export function LegalPage({ pageKey }: { pageKey: LegalPageKey }) {
  const { t } = useTranslation([I18N_NAMESPACE.LEGAL, I18N_NAMESPACE.PUBLIC_PAGES]);
  const defaultContent = useMemo(() => t(pageKey, { returnObjects: true }), [t, pageKey]);

  return (
    <div className="mx-auto w-full max-w-page">
      <EditablePage pageKey={pageKey} defaultContent={defaultContent}>
        <DocumentTitle fallback={t(`page.${pageKey}`, { ns: I18N_NAMESPACE.PUBLIC_PAGES })} />
        <div className="rounded-panel border border-divider bg-card p-5 leading-relaxed shadow-panel sm:p-8">
          <PageTitleSection>
            <BlockZone name="blocks" inset={INSET[pageKey]} />
          </PageTitleSection>
        </div>
      </EditablePage>
    </div>
  );
}
