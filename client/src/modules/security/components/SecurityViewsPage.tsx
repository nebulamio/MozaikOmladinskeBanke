import { Fragment, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { ScreenKey } from "@shared/access/catalog";
import { ViewSwitch } from "../../../components/ui/ViewSwitch";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ScreenPage } from "../../access/ScreenPage";
import { useSecurityDone, type SecurityListProps } from "../useSecurityDone";

interface SecurityViewsPageProps<TView extends string> {
  screen: ScreenKey;
  summary: ReactNode;
  views: readonly { value: TView; label: string }[];
  firstView: TView;
  renderList: (view: TView, props: SecurityListProps) => ReactNode;
}

/** Ekran s brojevima i nekoliko lista između kojih se bira. */
export function SecurityViewsPage<TView extends string>(props: SecurityViewsPageProps<TView>) {
  const { screen, summary, views, firstView, renderList } = props;
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const { message, finish, clear } = useSecurityDone();
  const [view, setView] = useState(firstView);

  return (
    <ScreenPage screen={screen} successMessage={message} summary={summary}>
      <ViewSwitch
        label={t("views")}
        views={views}
        value={view}
        onChange={(next) => {
          clear();
          setView(next);
        }}
      />
      {/* Svaka lista ima svoje filtere, pa pri promjeni kreće ispočetka. */}
      <Fragment key={view}>{renderList(view, { onDone: finish, onStart: clear })}</Fragment>
    </ScreenPage>
  );
}
