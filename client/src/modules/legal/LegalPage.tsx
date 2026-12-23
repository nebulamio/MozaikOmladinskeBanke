import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { APP_NAME } from "@shared/constants/app.const";
import { BLOCK_TYPE } from "@shared/constants/pageBlock.const";
import { PUBLIC_PAGE } from "@shared/constants/publicPage.const";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { BlockZone } from "../public-pages/blocks/BlockZone";
import { PageTitleSection } from "../public-pages/content/HeadingLevel";
import { EditablePage } from "../public-pages/editor/EditablePage";
import { usePageValue } from "../public-pages/editor/PageContentContext";
import { legalToBlocks } from "./legalToBlocks";

const DOCUMENT_KEY = {
  [PUBLIC_PAGE.TERMS_OF_USE]: "termsOfUse",
  [PUBLIC_PAGE.PRIVACY_POLICY]: "privacyPolicy",
} as const;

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
export function LegalPage({ pageKey }: { pageKey: keyof typeof DOCUMENT_KEY }) {
  const { t } = useTranslation(I18N_NAMESPACE.LEGAL);
  const legalDocument = useMemo(() => t(DOCUMENT_KEY[pageKey], { returnObjects: true }), [t, pageKey]);
  const defaultContent = useMemo(() => legalToBlocks(legalDocument), [legalDocument]);

  return (
    <div className="mx-auto w-full max-w-page">
      <EditablePage pageKey={pageKey} defaultContent={defaultContent}>
        <DocumentTitle fallback={legalDocument.title} />
        <div className="rounded-panel border border-divider bg-card p-5 leading-relaxed shadow-panel sm:p-8">
          <PageTitleSection>
            <BlockZone name="blocks" />
          </PageTitleSection>
        </div>
      </EditablePage>
    </div>
  );
}
