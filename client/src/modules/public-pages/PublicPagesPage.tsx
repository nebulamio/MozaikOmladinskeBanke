import { SCREEN } from "@shared/access/catalog";
import { PUBLIC_PAGE } from "@shared/constants/publicPage.const";
import { PageHero } from "../../components/ui/PageHero";
import { useScreenTexts } from "../access/useScreenTexts";
import { EditablePage } from "./editor/EditablePage";
import { LandingSections } from "./landing/LandingSections";
import { useDefaultLandingContent } from "./landing/useDefaultLandingContent";

/** Uređivanje landing stranice; prijavljena osoba je na početnoj adresi ne vidi. */
export function PublicPagesPage() {
  const { title, breadcrumb } = useScreenTexts(SCREEN.PUBLIC_PAGES);
  const defaultContent = useDefaultLandingContent();
  return (
    <div className="mx-auto w-full max-w-screen">
      <PageHero title={title} breadcrumb={breadcrumb} />
      <EditablePage pageKey={PUBLIC_PAGE.LANDING} defaultContent={defaultContent}>
        <LandingSections titleTag="h2" />
      </EditablePage>
    </div>
  );
}
