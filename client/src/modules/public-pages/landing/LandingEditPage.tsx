import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { APP_NAME } from "@shared/constants/app.const";
import { PUBLIC_PAGE } from "@shared/constants/publicPage.const";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EditablePage } from "../editor/EditablePage";
import { LandingSections } from "./LandingSections";
import { useDefaultLandingContent } from "./useDefaultLandingContent";

/** Landing kakvu vidi posjetilac, s dugmetom „Uredi stranicu“. */
export function LandingEditPage() {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const defaultContent = useDefaultLandingContent();
  const title = t(`page.${PUBLIC_PAGE.LANDING}`);

  useEffect(() => {
    document.title = `${title} | ${APP_NAME}`;
  }, [title]);

  return (
    <div className="mx-auto w-full max-w-screen">
      <EditablePage pageKey={PUBLIC_PAGE.LANDING} defaultContent={defaultContent}>
        <LandingSections />
      </EditablePage>
    </div>
  );
}
