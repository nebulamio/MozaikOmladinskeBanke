import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { CallListItem } from "@shared/api/callContract";
import { GRANT_TYPE } from "@shared/constants/bank.const";
import { CALL_STATUS, callPath } from "@shared/constants/call.const";
import type { CallListQuery } from "@shared/validation/callQuery.schema";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
import { DateRangeFilter } from "../../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter, SelectFilter } from "../../../components/list/filters";
import { ListView } from "../../../components/list/ListView";
import { describeRange } from "../../../components/list/RangePopover";
import { useListQuery } from "../../../components/list/useListQuery";
import { CreateButton } from "../../../components/ui/CreateButton";
import { ICON_BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { EyeIcon, PencilIcon, TrashIcon } from "../../../components/ui/icons";
import { formatAmount } from "../../../i18n/formatAmount";
import { formatDate } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ScreenPage } from "../../access/ScreenPage";
import { useCan } from "../../access/useMyAccess";
import { useScreenTexts } from "../../access/useScreenTexts";
import { fetchCalls } from "../calls.api";
import { CallDialogs, type OpenCallDialog } from "./CallDialogs";
import { CallStatusTag } from "./CallStatusTag";
import { GrantTypeLabel } from "./GrantTypeLabel";
import { useCallYears } from "./useCallYears";

const GRANT_TYPES = Object.values(GRANT_TYPE);
const CALL_STATUSES = Object.values(CALL_STATUS);

type CallFilters = Pick<CallListQuery, "q" | "grantType" | "year" | "status" | "applicationsFrom" | "applicationsTo">;

export function CallsAdminPage() {
  const { t } = useTranslation(I18N_NAMESPACE.CALLS);
  const { t: tCommon } = useTranslation();
  const { title } = useScreenTexts(SCREEN.CALLS);
  const canEdit = useCan(ACTION.CALLS_EDIT);
  const canDelete = useCan(ACTION.CALLS_DELETE);
  const [dialog, setDialog] = useState<OpenCallDialog | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const { query, filters, setFilters, setPage } = useListQuery<CallFilters>();
  const list = useQuery({
    queryKey: queryKeys.calls.list(query),
    queryFn: () => fetchCalls(query),
    placeholderData: keepPreviousData,
  });
  const years = useCallYears();

  function openDialog(next: OpenCallDialog): void {
    setMessage(null);
    setDialog(next);
  }

  const columns: Column<CallListItem>[] = [
    {
      key: "name",
      header: t("field.name"),
      cell: ({ title: callTitle, bankCount }) => (
        <div className="min-w-0">
          <p className="font-semibold wrap-anywhere">{callTitle}</p>
          <p className="text-hint text-muted">{t("bankCount", { count: bankCount })}</p>
        </div>
      ),
    },
    { key: "grantType", header: t("field.grantType"), cell: ({ grantType }) => <GrantTypeLabel grantType={grantType} /> },
    { key: "year", header: t("field.year"), cell: ({ year }) => year },
    { key: "budget", header: t("field.budget"), cell: ({ budget }) => <span className="whitespace-nowrap">{formatAmount(budget)}</span> },
    {
      key: "applications",
      header: t("field.applications"),
      cell: ({ applicationStartAt, applicationEndAt }) =>
        applicationStartAt === null && applicationEndAt === null
          ? tCommon("list.none")
          : describeRange(
              applicationStartAt === null ? undefined : formatDate(applicationStartAt),
              applicationEndAt === null ? undefined : formatDate(applicationEndAt),
              tCommon,
            ),
    },
    { key: "status", header: t("field.status"), cell: ({ status }) => <CallStatusTag status={status} /> },
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      hasThreeActions: true,
      cell: (call) => (
        <div className="flex justify-end">
          <a
            href={callPath(call.slug)}
            target="_blank"
            rel="noopener"
            aria-label={t("button.open", { title: call.title })}
            className={ICON_BUTTON_STYLE}
          >
            <EyeIcon />
          </a>
          {canEdit && (
            <button
              type="button"
              onClick={() => openDialog({ kind: "edit", call })}
              aria-label={t("button.edit", { title: call.title })}
              className={ICON_BUTTON_STYLE}
            >
              <PencilIcon />
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => openDialog({ kind: "delete", call })}
              aria-label={t("button.delete", { title: call.title })}
              className={ICON_BUTTON_STYLE}
            >
              <TrashIcon />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <ScreenPage screen={SCREEN.CALLS} successMessage={message}>
      <FilterBar action={canEdit && <CreateButton label={t("button.create")} onClick={() => openDialog({ kind: "create" })} />}>
        <SearchFilter placeholder={t("filter.search")} onChange={(q) => setFilters({ q })} />
        <SelectFilter
          label={t("field.grantType")}
          emptyLabel={t("filter.allTypes")}
          options={GRANT_TYPES.map((type) => ({ value: type, label: t(`grantType.${type}`) }))}
          value={filters.grantType}
          onChange={(value) => setFilters({ grantType: GRANT_TYPES.find((type) => type === value) })}
        />
        <SelectFilter
          label={t("field.year")}
          emptyLabel={t("filter.allYears")}
          options={(years.data ?? []).map((year) => ({ value: String(year), label: String(year) }))}
          value={filters.year?.toString()}
          onChange={(value) => setFilters({ year: value === undefined ? undefined : Number(value) })}
        />
        <SelectFilter
          label={t("field.status")}
          emptyLabel={t("filter.allStatuses")}
          options={CALL_STATUSES.map((status) => ({ value: status, label: t(`status.${status}`) }))}
          value={filters.status}
          onChange={(value) => setFilters({ status: CALL_STATUSES.find((status) => status === value) })}
        />
        <DateRangeFilter
          label={t("field.applications")}
          from={filters.applicationsFrom}
          to={filters.applicationsTo}
          onChange={({ from, to }) => setFilters({ applicationsFrom: from, applicationsTo: to })}
        />
      </FilterBar>
      <ListView caption={title} query={list} columns={columns} rowKey={({ id }) => id} onPageChange={setPage} />
      {dialog && (
        <CallDialogs
          open={dialog}
          onClose={() => setDialog(null)}
          onDone={(done) => {
            // Zahtjev može završiti i kad je njegov dijalog već zatvoren; tada drugi dijalog ostaje otvoren.
            setDialog((current) => (current === dialog ? null : current));
            setMessage(done);
          }}
        />
      )}
    </ScreenPage>
  );
}
