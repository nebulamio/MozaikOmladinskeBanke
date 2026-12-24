import { useTranslation } from "react-i18next";
import {
  SUPPORT_ASSIGNEE_FILTER,
  SUPPORT_TICKET_CATEGORY,
  SUPPORT_TICKET_PRIORITY,
  SUPPORT_TICKET_STATUS,
} from "@shared/constants/support.const";
import type { SupportTicketListQuery } from "@shared/validation/support.schema";
import { DateRangeFilter } from "../../components/list/DateRangeFilter";
import { FilterBar, SearchFilter, SelectFilter } from "../../components/list/filters";
import { ListAlert } from "../../components/list/ListAlert";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { fullName } from "../access/fullName";
import { useAssignees } from "./useAssignees";

export type SupportListFilters = Omit<SupportTicketListQuery, "page" | "pageSize">;

const STATUSES = Object.values(SUPPORT_TICKET_STATUS);
const CATEGORIES = Object.values(SUPPORT_TICKET_CATEGORY);
const PRIORITIES = Object.values(SUPPORT_TICKET_PRIORITY);
const ASSIGNEE_FILTERS = Object.values(SUPPORT_ASSIGNEE_FILTER);

/** Izbor je „meni“, „nedodijeljeni“ ili ID osobe. */
function toAssigneeFilter(value: string | undefined): SupportListFilters["assignee"] {
  if (value === undefined) return undefined;
  return ASSIGNEE_FILTERS.find((filter) => filter === value) ?? Number(value);
}

interface SupportFiltersProps {
  filters: Partial<SupportListFilters>;
  onChange: (changed: Partial<SupportListFilters>) => void;
}

export function SupportFilters({ filters, onChange }: SupportFiltersProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const { t: tHelp } = useTranslation(I18N_NAMESPACE.HELP);
  const { data: assignees = [], error } = useAssignees();

  return (
    <>
      <FilterBar>
        <SearchFilter placeholder={t("filter.search")} onChange={(q) => onChange({ q })} />
        <SelectFilter
          label={t("field.status")}
          emptyLabel={t("filter.allStatuses")}
          options={STATUSES.map((status) => ({ value: status, label: t(`status.${status}`) }))}
          value={filters.status}
          onChange={(value) => onChange({ status: STATUSES.find((status) => status === value) })}
        />
        <SelectFilter
          label={t("field.category")}
          emptyLabel={t("filter.allCategories")}
          options={CATEGORIES.map((category) => ({ value: category, label: tHelp(`category.${category}`) }))}
          value={filters.category}
          onChange={(value) => onChange({ category: CATEGORIES.find((category) => category === value) })}
        />
        <SelectFilter
          label={t("field.priority")}
          emptyLabel={t("filter.allPriorities")}
          options={PRIORITIES.map((priority) => ({ value: priority, label: t(`priority.${priority}`) }))}
          value={filters.priority}
          onChange={(value) => onChange({ priority: PRIORITIES.find((priority) => priority === value) })}
        />
        <SelectFilter
          label={t("field.assignee")}
          emptyLabel={t("filter.allAssignees")}
          options={[
            { value: SUPPORT_ASSIGNEE_FILTER.ME, label: t("filter.me") },
            { value: SUPPORT_ASSIGNEE_FILTER.UNASSIGNED, label: t("filter.unassigned") },
            ...assignees.map((person) => ({ value: String(person.id), label: fullName(person) })),
          ]}
          value={filters.assignee?.toString()}
          onChange={(value) => onChange({ assignee: toAssigneeFilter(value) })}
        />
        <DateRangeFilter
          label={t("field.createdAt")}
          from={filters.receivedFrom}
          to={filters.receivedTo}
          onChange={({ from, to }) => onChange({ receivedFrom: from, receivedTo: to })}
        />
      </FilterBar>
      <ListAlert error={error} />
    </>
  );
}
