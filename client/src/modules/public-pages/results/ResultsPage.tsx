import { useId } from "react";
import { useTranslation } from "react-i18next";
import { PUBLIC_PAGE, PUBLIC_PAGE_PATH } from "@shared/constants/publicPage.const";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import type { BlockPageContent } from "@shared/validation/pageContent.schema";
import { EMPTY_PAGE_SEO } from "@shared/validation/pageSeo.schema";
import { PageTitle } from "../../../components/ui/PageTitle";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { BlockZone } from "../blocks/BlockZone";
import { BlockPageTitle } from "../content/BlockPageTitle";
import { PageTitleSection } from "../content/HeadingLevel";
import { SharePageButton } from "../content/SharePageButton";
import { EditablePage } from "../editor/EditablePage";
import { useIsEditing, usePageValue } from "../editor/PageContentContext";

/** Stranica kreće prazna; sadržaj dodaje osoba s pravom uređivanja. */
const DEFAULT_CONTENT: BlockPageContent = { seo: EMPTY_PAGE_SEO, blocks: [] };

/** Poruka posjetiocu dok stranica nema nijedan vidljiv blok. */
function UnderConstruction() {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const titleId = useId();
  const isEditing = useIsEditing();
  const blocks = usePageValue<PageBlock[]>("blocks");
  if (isEditing || blocks.some(({ isHidden }) => !isHidden)) return null;
  return (
    <div className="flex min-h-[40vh] items-center justify-center text-center">
      <PageTitle id={titleId} title={t(`page.${PUBLIC_PAGE.RESULTS}`)} className="sr-only" />
      <p className="text-sm text-muted">{t("underConstruction")}</p>
    </div>
  );
}

/** „Naši rezultati“; svi je čitaju, a osoba s pravom je na istoj adresi i uređuje. */
export function ResultsPage() {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  return (
    <div className="mx-auto w-full max-w-screen">
      <EditablePage pageKey={PUBLIC_PAGE.RESULTS} defaultContent={DEFAULT_CONTENT}>
        <SharePageButton path={PUBLIC_PAGE_PATH[PUBLIC_PAGE.RESULTS]} fallbackTitle={t(`page.${PUBLIC_PAGE.RESULTS}`)} />
        <PageTitleSection>
          <BlockZone name="blocks" />
        </PageTitleSection>
        <UnderConstruction />
        {/* Zadnji, jer i naslov u `UnderConstruction` upisuje karticu browsera. */}
        <BlockPageTitle fallback={t(`page.${PUBLIC_PAGE.RESULTS}`)} />
      </EditablePage>
    </div>
  );
}
