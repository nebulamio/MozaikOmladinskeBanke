import { useEffect } from "react";
import { APP_NAME } from "@shared/constants/app.const";
import { PUBLIC_PAGE } from "@shared/constants/publicPage.const";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { PageContentProvider } from "../editor/PageContentContext";
import { usePageContent } from "../usePageContent";
import { LandingSections } from "./LandingSections";
import { useDefaultLandingContent } from "./useDefaultLandingContent";

/** Početna za osobu koja nije prijavljena. */
export function LandingPage() {
  const defaultContent = useDefaultLandingContent();
  const { data, error, refetch } = usePageContent(PUBLIC_PAGE.LANDING);

  useEffect(() => {
    document.title = APP_NAME;
  }, []);

  if (data) {
    return (
      <PageContentProvider value={{ content: data.content ?? defaultContent, isEditing: false }}>
        <LandingSections titleTag="h1" />
      </PageContentProvider>
    );
  }
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />;
  return <LoadingState />;
}
