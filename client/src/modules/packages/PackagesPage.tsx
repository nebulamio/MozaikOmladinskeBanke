import { useEffect, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { PackageListItem } from "@shared/api/accessContract";
import { SYSTEM_PACKAGE } from "@shared/constants/package.const";
import type { PackageListQuery } from "@shared/validation/access.schema";
import { queryKeys } from "../../api/queryKeys";
import type { Column } from "../../components/list/DataTable";
import { FilterBar, SearchFilter } from "../../components/list/filters";
import { ListView } from "../../components/list/ListView";
import { useListQuery } from "../../components/list/useListQuery";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { PlusIcon } from "../../components/ui/icons";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { ScreenPage } from "../access/ScreenPage";
import { useCan } from "../access/useMyAccess";
import { useScreenTexts } from "../access/useScreenTexts";
import { PackageDialogs, type OpenPackageDialog, type PackageDone } from "./components/PackageDialogs";
import { PackageRowButtons } from "./components/PackageRowButtons";
import { fetchPackages } from "./packages.api";

export function PackagesPage() {
  const { t } = useTranslation(I18N_NAMESPACE.PACKAGES);
  const { title } = useScreenTexts(SCREEN.PACKAGES);
  const canEdit = useCan(ACTION.PACKAGES_EDIT);
  const [dialog, setDialog] = useState<OpenPackageDialog | null>(null);
  const [done, setDone] = useState<PackageDone | null>(null);
  const createButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (done?.isDeleted) createButton.current?.focus();
  }, [done]);
  const { query, setFilters, setPage } = useListQuery<Pick<PackageListQuery, "q">>();
  const list = useQuery({
    queryKey: queryKeys.packages.list(query),
    queryFn: () => fetchPackages(query),
    placeholderData: keepPreviousData,
  });

  function openDialog(next: OpenPackageDialog): void {
    setDone(null);
    setDialog(next);
  }

  const columns: Column<PackageListItem>[] = [
    {
      key: "name",
      header: t("list.name"),
      cell: ({ name }) => <span className="font-semibold wrap-anywhere">{name}</span>,
    },
    { key: "actionCount", header: t("list.actionCount"), cell: ({ actionCount }) => actionCount },
    { key: "userCount", header: t("list.userCount"), cell: ({ userCount }) => userCount ?? t("list.everyone") },
    {
      key: "operations",
      header: t("list.operations"),
      isActions: true,
      cell: (item) => (
        <PackageRowButtons
          item={item}
          canEdit={canEdit && item.systemKey !== SYSTEM_PACKAGE.SYSTEM_ADMIN}
          onView={() => openDialog({ kind: "view", item })}
          onEdit={() => openDialog({ kind: "edit", item })}
          onDelete={() => openDialog({ kind: "delete", item })}
        />
      ),
    },
  ];

  return (
    <ScreenPage screen={SCREEN.PACKAGES} successMessage={done?.message}>
      <FilterBar
        action={
          canEdit && (
            <button
              ref={createButton}
              type="button"
              onClick={() => openDialog({ kind: "create" })}
              className={BUTTON_STYLE.primary}
            >
              <PlusIcon className="size-4" />
              {t("button.create")}
            </button>
          )
        }
      >
        <SearchFilter placeholder={t("search")} onChange={(q) => setFilters({ q })} />
      </FilterBar>
      <ListView caption={title} query={list} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {dialog && (
        <PackageDialogs
          open={dialog}
          onClose={() => setDialog(null)}
          onDone={(finished) => {
            // Zahtjev može završiti i kad je njegov dijalog već zatvoren; tada drugi dijalog ostaje otvoren.
            setDialog((current) => (current === dialog ? null : current));
            setDone(finished);
          }}
        />
      )}
    </ScreenPage>
  );
}
