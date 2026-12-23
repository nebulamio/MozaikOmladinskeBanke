import { useEffect } from "react";
import { PUBLIC_PAGE } from "@shared/constants/publicPage.const";
import { getTabTitle } from "@shared/pages/pageTitle";
import { EMPTY_PAGE_SEO } from "@shared/validation/pageSeo.schema";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { PageViewProvider } from "../editor/PageContentContext";
import { usePageContent } from "../usePageContent";
import { LandingSections } from "./LandingSections";
import { useDefaultLandingContent } from "./useDefaultLandingContent";

/** Javna početna; ista za posjetioca i prijavljenu osobu. */
export function LandingPage() {
  const defaultContent = useDefaultLandingContent();
  const { data, error, refetch } = usePageContent(PUBLIC_PAGE.LANDING);

  const title = getTabTitle(data?.content?.seo ?? EMPTY_PAGE_SEO, null);

  useEffect(() => {
    document.title = title;
  }, [title]);

  if (data) {
    return (
      <PageViewProvider content={data.content ?? defaultContent}>
        <LandingSections />
      </PageViewProvider>
    );
  }
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  return <LoadingState />;
}
