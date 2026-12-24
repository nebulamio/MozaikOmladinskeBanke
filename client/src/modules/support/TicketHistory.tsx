import { useTranslation } from "react-i18next";
import type { SupportTicketDetails, SupportTicketEvent } from "@shared/api/supportContract";
import { SUPPORT_TICKET_EVENT } from "@shared/constants/support.const";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { formatDateTime } from "../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../i18n/namespaces";

/** Šta se promijenilo, npr. „Status: Otvoren → Riješen“. */
function useEventText(): (event: SupportTicketEvent) => string {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  return (event) => {
    switch (event.type) {
      case SUPPORT_TICKET_EVENT.STATUS:
        return t("event.status", { from: t(`status.${event.from}`), to: t(`status.${event.to}`) });
      case SUPPORT_TICKET_EVENT.PRIORITY:
        return t("event.priority", { from: t(`priority.${event.from}`), to: t(`priority.${event.to}`) });
      case SUPPORT_TICKET_EVENT.ASSIGNMENT:
        if (event.to === null) return t("event.unassigned", { from: event.from });
        if (event.from === null) return t("event.assigned", { to: event.to });
        return t("event.reassigned", { from: event.from, to: event.to });
      case SUPPORT_TICKET_EVENT.NOTES:
        return t("event.notes");
      default:
        return event satisfies never;
    }
  };
}

const ROW_STYLE = "flex flex-col gap-0.5 px-3.5 py-2 sm:flex-row sm:justify-between sm:gap-4";

/** Najnovije prvo; na dnu je prijem tiketa. */
export function TicketHistory({ ticket }: { ticket: SupportTicketDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const eventText = useEventText();
  return (
    <section>
      <SectionTitle>{t("field.history")}</SectionTitle>
      <ol className="divide-y divide-divider rounded-field border border-divider">
        {ticket.events.map((event) => (
          <li key={event.id} className={ROW_STYLE}>
            <span className="wrap-anywhere">{eventText(event)}</span>
            <span className="shrink-0 text-hint text-muted">
              {t("whenAndWho", { date: formatDateTime(event.createdAt), name: event.actorName })}
            </span>
          </li>
        ))}
        <li className={ROW_STYLE}>
          <span>{t("event.received")}</span>
          <span className="shrink-0 text-hint text-muted">{formatDateTime(ticket.createdAt)}</span>
        </li>
      </ol>
    </section>
  );
}
