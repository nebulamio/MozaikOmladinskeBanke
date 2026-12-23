import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { PublicPageListItem } from "@shared/api/publicPageContract";
import { queryKeys } from "../../api/queryKeys";
import { PUBLIC_PAGE_ROUTE } from "../../app/clientRoutes.const";
import { DataTable, type Column } from "../../components/list/DataTable";
import { ICON_BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { EyeIcon, PencilIcon } from "../../components/ui/icons";
import { LoadError } from "../../components/ui/LoadError";
import { LoadingState } from "../../components/ui/LoadingState";
import { formatDate } from "../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { ScreenPage } from "../access/ScreenPage";
import { useCan } from "../access/useMyAccess";
import { useScreenTexts } from "../access/useScreenTexts";
import { fetchPublicPages } from "./publicPages.api";

/** Spisak javnih stranica; svaka se otvara i uređuje u novom tabu. */
export function PublicPagesPage() {
  const { t } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const { title } = useScreenTexts(SCREEN.PUBLIC_PAGES);
  const canEdit = useCan(ACTION.PUBLIC_PAGES_EDIT);
  const { data, error, refetch } = useQuery({ queryKey: queryKeys.publicPages.list, queryFn: fetchPublicPages });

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
          aria-label={t(canEdit ? "list.edit" : "list.view", { page: t(`page.${key}`) })}
          className={ICON_BUTTON_STYLE}
        >
          {canEdit ? <PencilIcon /> : <EyeIcon />}
        </a>
      ),
    },
  ];

  return (
    <ScreenPage screen={SCREEN.PUBLIC_PAGES}>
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
