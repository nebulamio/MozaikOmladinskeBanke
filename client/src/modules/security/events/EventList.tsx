import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { SecurityEventListItem } from "@shared/api/securityContract";
import { SECURITY_EVENT_STATUS, SECURITY_EVENT_VIEW, type SecurityEventView } from "@shared/constants/securityEvent.const";
import { queryKeys } from "../../../api/queryKeys";
import type { Column } from "../../../components/list/DataTable";
import { Alert } from "../../../components/ui/Alert";
import { ListView } from "../../../components/list/ListView";
import { useListQuery } from "../../../components/list/useListQuery";
import { EyeIcon } from "../../../components/ui/icons";
import { formatDateTime } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useCan } from "../../access/useMyAccess";
import { LocationCell, StackedCell, TimeCell } from "../components/cells";
import { RowButton } from "../components/RowButton";
import { fetchSecurityEvents } from "../security.api";
import type { SecurityListProps } from "../useSecurityDone";
import { EventDialog } from "./EventDialog";
import { EventFilters, type EventListFilters } from "./EventFilters";
import { EventPerson } from "./EventPerson";
import { EventStatusTag } from "./EventStatusTag";
import { describeEvent } from "./eventText";
import { ReviewButton } from "./ReviewButton";

interface EventListProps extends SecurityListProps {
  view: SecurityEventView;
}

/** Upozorenja se otvaraju s onima koja još nisu pregledana. */
export function EventList({ view, onDone, onStart }: EventListProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const isAlerts = view === SECURITY_EVENT_VIEW.ALERTS;
  const hasReviewRight = useCan(ACTION.SECURITY_EVENTS_REVIEW);
  const { query, filters, setFilters, setPage } = useListQuery<EventListFilters>(
    isAlerts ? { status: SECURITY_EVENT_STATUS.NEW } : {},
  );
  const canReview = ({ reviewed }: SecurityEventListItem) => isAlerts && hasReviewRight && reviewed === null;
  const [opened, setOpened] = useState<SecurityEventListItem | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const viewQuery = { ...query, view };
  const events = useQuery({
    queryKey: queryKeys.security.events(viewQuery),
    queryFn: () => fetchSecurityEvents(viewQuery),
    placeholderData: keepPreviousData,
  });

  const statusColumn: Column<SecurityEventListItem> = {
    key: "status",
    header: t("field.status"),
    cell: ({ reviewed }) => <EventStatusTag reviewed={reviewed} />,
  };
  const columns: readonly Column<SecurityEventListItem>[] = [
    {
      key: "event",
      header: t("field.event"),
      cell: (event) => <StackedCell isStrong title={t(`eventType.${event.type}`)} notes={[describeEvent(event, t)]} />,
    },
    { key: "person", header: t("field.person"), cell: (event) => <EventPerson event={event} /> },
    { key: "address", header: t("field.address"), cell: (event) => <LocationCell {...event} /> },
    { key: "time", header: t("field.time"), cell: ({ createdAt }) => <TimeCell at={createdAt} /> },
    ...(isAlerts ? [statusColumn] : []),
    {
      key: "operations",
      header: t("field.operations"),
      isActions: true,
      cell: (event) => (
        <>
          <RowButton
            label={t("event.view", { type: t(`eventType.${event.type}`), date: formatDateTime(event.createdAt) })}
            onClick={() => setOpened(event)}
          >
            <EyeIcon />
          </RowButton>
          {canReview(event) && (
            <ReviewButton
              event={event}
              onStart={() => {
                onStart();
                setReviewError(null);
              }}
              onReviewed={() => onDone(t("event.reviewDone"))}
              onFailed={setReviewError}
            />
          )}
        </>
      ),
    },
  ];

  return (
    <>
      <EventFilters view={view} filters={filters} onChange={setFilters} />
      <Alert tone="error">{reviewError}</Alert>
      <ListView
        caption={t(`eventView.${view}`)}
        query={events}
        columns={columns}
        rowKey={({ id }) => id}
        onPageChange={setPage}
      />
      {opened && (
        <EventDialog
          event={opened}
          canReview={canReview(opened)}
          onReviewed={() => {
            setOpened(null);
            onDone(t("event.reviewDone"));
          }}
          onClose={() => setOpened(null)}
        />
      )}
    </>
  );
}
