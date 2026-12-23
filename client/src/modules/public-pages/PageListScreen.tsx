import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { PageScreenKey } from "@shared/access/publicPageAccess";
import type { PublicPageListItem } from "@shared/api/publicPageContract";
import { queryKeys } from "../../api/queryKeys";
import { PUBLIC_PAGE_ROUTE } from "../../app/clientRoutes.const";
import { DataTable, type Column } from "../../components/list/DataTable";
import { ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { PencilIcon } from "../../components/ui/icons";
import { LoadError } from "../../components/ui/LoadError";
import { LoadingState } from "../../components/ui/LoadingState";
import { formatDate } from "../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { ScreenPage } from "../access/ScreenPage";
import { useScreenTexts } from "../access/useScreenTexts";
import { fetchPageList } from "./publicPages.api";

/** Spisak stranica koje osoba smije uređivati; svaka se otvara u novom tabu. */
export function PageListScreen({ screen }: { screen: PageScreenKey }) {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { title } = useScreenTexts(screen);
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.publicPages.list(screen),
    queryFn: () => fetchPageList(screen),
  });

  const columns: Column<PublicPageListItem>[] = [
    {
      key: "name",
      header: t("list.name"),
      cell: ({ key }) => <span className="font-semibold">{t(`page.${key}`)}</span>,
    },
    { key: "address", header: t("list.address"), cell: ({ key }) => PUBLIC_PAGE_ROUTE[key].view },
    {
      key: "lastChange",
      header: t("list.lastChange"),
      cell: ({ lastChange }) =>
        lastChange
          ? `${formatDate(lastChange.at)} · ${lastChange.firstName} ${lastChange.lastName}`
          : t("list.neverChanged"),
    },
    {
      key: "operations",
      header: t("list.operations"),
      isActions: true,
      cell: ({ key }) => (
        <a
          href={PUBLIC_PAGE_ROUTE[key].edit}
          target="_blank"
          rel="noopener"
          aria-label={t("list.edit", { page: t(`page.${key}`) })}
          className={ICON_BUTTON_STYLE}
        >
          <PencilIcon />
        </a>
      ),
    },
  ];

  return (
    <ScreenPage screen={screen}>
      {data ? (
        <DataTable caption={title} columns={columns} rows={data} rowKey={({ key }) => key} />
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </ScreenPage>
  );
}
