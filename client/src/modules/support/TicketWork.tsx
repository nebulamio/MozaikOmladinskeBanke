import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { ACTION } from "@shared/access/catalog";
import type { SupportTicketDetails } from "@shared/api/supportContract";
import {
  SUPPORT_TICKET_EVENT,
  SUPPORT_TICKET_PRIORITY,
  SUPPORT_TICKET_STATUS,
} from "@shared/constants/support.const";
import { getApiErrorMessage } from "../../api/getApiErrorMessage";
import { Field } from "../../components/form/Field";
import { INPUT_STYLE } from "../../components/form/inputStyles";
import { ListAlert } from "../../components/list/ListAlert";
import { Alert } from "../../components/ui/Alert";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { formatDateTime } from "../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { fullName } from "../access/fullName";
import { useCan } from "../access/useMyAccess";
import { useCurrentUser } from "../auth/useCurrentUser";
import { assignTicket, changeTicketPriority, changeTicketStatus, takeTicket } from "./support.api";
import { useAssignees } from "./useAssignees";
import type { TicketChange } from "./useTicketChange";

const PRIORITIES = Object.values(SUPPORT_TICKET_PRIORITY);
/** `<select>` nema vrijednost `null`. */
const NOT_ASSIGNED = "";

interface TicketWorkProps {
  ticket: SupportTicketDetails;
  change: TicketChange;
}

function StatusButton({ ticket, change }: TicketWorkProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const isOpen = ticket.status === SUPPORT_TICKET_STATUS.OPEN;
  const next = isOpen ? SUPPORT_TICKET_STATUS.RESOLVED : SUPPORT_TICKET_STATUS.OPEN;
  const texts = isOpen ? "resolve" : "reopen";
  return (
    <button
      type="button"
      aria-disabled={change.isPending}
      onClick={() => change.run({ send: () => changeTicketStatus(ticket.id, next), doneMessage: t(`${texts}.done`) })}
      className={isOpen ? BUTTON_STYLE.primary : BUTTON_STYLE.secondary}
    >
      {t(`${texts}.action`)}
    </button>
  );
}

function PrioritySelect({ ticket, change }: TicketWorkProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  return (
    <Field label={t("field.priority")} isRequired={false}>
      {(control) => (
        <select
          {...control}
          value={change.chosen?.priority ?? ticket.priority}
          aria-disabled={change.isPending}
          onChange={(event) => {
            const priority = PRIORITIES.find((value) => value === event.target.value);
            if (!priority) return;
            change.run({
              send: () => changeTicketPriority(ticket.id, priority),
              doneMessage: t("priorityChanged"),
              chosen: { priority },
            });
          }}
          className={INPUT_STYLE}
        >
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {t(`priority.${priority}`)}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

function AssigneeSelect({ ticket, change }: TicketWorkProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const { data: assignees = [], error } = useAssignees();
  const { assignee } = ticket;
  // Osoba koja je u međuvremenu izgubila ekran ostaje u izboru dok je tiket njen.
  const options = assignee && !assignees.some(({ id }) => id === assignee.id) ? [assignee, ...assignees] : assignees;
  const chosenId = change.chosen?.assigneeId;
  const shownId = chosenId === undefined ? (assignee?.id ?? null) : chosenId;

  return (
    <Field label={t("field.assignee")} isRequired={false} description={<ListAlert error={error} />}>
      {(control) => (
        <select
          {...control}
          value={shownId === null ? NOT_ASSIGNED : String(shownId)}
          aria-disabled={change.isPending}
          onChange={(event) => {
            const assigneeId = event.target.value === NOT_ASSIGNED ? null : Number(event.target.value);
            change.run({
              send: () => assignTicket(ticket.id, assigneeId),
              doneMessage: t(assigneeId === null ? "assign.removed" : "assign.done"),
              chosen: { assigneeId },
            });
          }}
          className={INPUT_STYLE}
        >
          <option value={NOT_ASSIGNED}>{t("notAssigned")}</option>
          {options.map((person) => (
            <option key={person.id} value={person.id}>
              {fullName(person)}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

/** Rad na tiketu; svaka radnja se vidi samo uz svoju akciju iz kataloga, a server je provjerava ponovo. */
export function TicketWork({ ticket, change }: TicketWorkProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const { data: currentUser } = useCurrentUser();
  const canChangeStatus = useCan(ACTION.SUPPORT_CHANGE_STATUS);
  const canChangePriority = useCan(ACTION.SUPPORT_CHANGE_PRIORITY);
  const canAssign = useCan(ACTION.SUPPORT_ASSIGN);
  const canTake = useCan(ACTION.SUPPORT_TAKE) && ticket.assignee?.id !== currentUser?.id;
  // Zadnja dodjela u historiji je ona koja važi.
  const assigned = ticket.assignee && ticket.events.find(({ type }) => type === SUPPORT_TICKET_EVENT.ASSIGNMENT);

  // „Preuzmi tiket“ poslije uspjeha nestaje, pa fokus ide na dio u kojem je bio.
  const section = useRef<HTMLElement>(null);

  return (
    <section
      ref={section}
      tabIndex={-1}
      aria-label={t("work")}
      className="grid gap-3 rounded-field border border-divider p-3.5 sm:grid-cols-2"
    >
      {canChangePriority && <PrioritySelect ticket={ticket} change={change} />}
      <div className="min-w-0">
        {canAssign ? (
          <AssigneeSelect ticket={ticket} change={change} />
        ) : (
          <>
            <p className="font-semibold">{t("field.assignee")}</p>
            <p className="mt-1.5">{ticket.assignee ? fullName(ticket.assignee) : t("notAssigned")}</p>
          </>
        )}
        {assigned && (
          <p className="mt-1 text-hint text-muted">
            {t("assignedBy", { date: formatDateTime(assigned.createdAt), name: assigned.actorName })}
          </p>
        )}
      </div>
      {(canChangeStatus || canTake) && (
        <div className="flex flex-wrap gap-2 sm:col-span-full">
          {canChangeStatus && <StatusButton ticket={ticket} change={change} />}
          {canTake && (
            <button
              type="button"
              aria-disabled={change.isPending}
              onClick={() =>
                change.run({
                  send: () => takeTicket(ticket.id),
                  doneMessage: t("take.done"),
                  after: () => section.current?.focus(),
                })
              }
              className={BUTTON_STYLE.secondary}
            >
              {t("take.action")}
            </button>
          )}
        </div>
      )}
      {/* Uz kontrole koje ih izazivaju, da se vide i na mobitelu. */}
      <div className="sm:col-span-full">
        <Alert tone="success">{change.doneMessage}</Alert>
        <Alert tone="error">{change.error && getApiErrorMessage(change.error)}</Alert>
      </div>
    </section>
  );
}
