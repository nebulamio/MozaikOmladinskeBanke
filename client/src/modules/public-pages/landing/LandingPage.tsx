import { useEffect } from "react";
import { PUBLIC_PAGE } from "@shared/constants/publicPage.const";
import { getTabTitle } from "@shared/pages/pageTitle";
import type { PageSeo } from "@shared/validation/pageSeo.schema";
import { EditablePage } from "../editor/EditablePage";
import { usePageValue } from "../editor/PageContentContext";
import { LandingSections } from "./LandingSections";
import { useDefaultLandingContent } from "./useDefaultLandingContent";

function LandingTabTitle() {
  const title = getTabTitle(usePageValue<PageSeo>("seo"), null);
  useEffect(() => {
    document.title = title;
  }, [title]);
  return null;
}

/** Javna početna, na koju vodi logo; svi je čitaju, a osoba s pravom je na istoj adresi i uređuje. */
export function LandingPage() {
  const defaultContent = useDefaultLandingContent();
  return (
    <div className="mx-auto w-full max-w-screen">
      <EditablePage pageKey={PUBLIC_PAGE.LANDING} defaultContent={defaultContent}>
        <LandingSections />
        <LandingTabTitle />
      </EditablePage>
    </div>
  );
}
