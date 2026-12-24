import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { SupportTicketListItem } from "@shared/api/supportContract";
import { getApiErrorMessage } from "../../api/getApiErrorMessage";
import { queryKeys } from "../../api/queryKeys";
import { Alert } from "../../components/ui/Alert";
import { Dialog } from "../../components/ui/Dialog";
import { LoadError } from "../../components/ui/LoadError";
import { LoadingState } from "../../components/ui/LoadingState";
import { useLeaveGuard } from "../../components/ui/useLeaveGuard";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { useScreenTexts } from "../access/useScreenTexts";
import { fetchTicket } from "./support.api";
import { TicketAttachments } from "./TicketAttachments";
import { TicketHistory } from "./TicketHistory";
import { TicketNotes } from "./TicketNotes";
import { TicketSummary } from "./TicketSummary";
import { TicketWork } from "./TicketWork";
import { useTicketChange } from "./useTicketChange";

interface TicketDialogProps {
  /** Red iz liste; broj tiketa je tu i dok se tiket učitava. */
  ticket: SupportTicketListItem;
  onClose: () => void;
}

export function TicketDialog({ ticket, onClose }: TicketDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const { title: screenTitle } = useScreenTexts(SCREEN.SUPPORT);
  const change = useTicketChange();
  // Nesačuvane napomene se ne gube bez pitanja.
  const { setHasChanges, leave, question } = useLeaveGuard();
  const { data: details, error, refetch } = useQuery({
    queryKey: queryKeys.support.details(ticket.id),
    queryFn: () => fetchTicket(ticket.id),
  });

  return (
    <>
      <Dialog title={t("number", { id: ticket.id })} eyebrow={screenTitle} layout="panel" onClose={() => leave(onClose)}>
        {details ? (
          <div className="grid gap-5">
            <Alert tone="error">{error && getApiErrorMessage(error)}</Alert>
            <TicketSummary ticket={details} />
            <TicketAttachments ticketId={details.id} attachments={details.attachments} />
            <TicketWork ticket={details} change={change} />
            <TicketNotes ticket={details} onDirtyChange={setHasChanges} />
            <TicketHistory ticket={details} />
          </div>
        ) : error ? (
          <LoadError error={error} onRetry={() => void refetch()} />
        ) : (
          <LoadingState />
        )}
      </Dialog>
      {question}
    </>
  );
}
