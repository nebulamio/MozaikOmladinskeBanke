import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { SupportTicketDetails } from "@shared/api/supportContract";
import { SUPPORT_TICKET_EVENT, SUPPORT_TICKET_STATUS } from "@shared/constants/support.const";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { Detail, DetailList } from "../../components/ui/DetailList";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { formatDateTime } from "../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { fullName } from "../access/fullName";
import { CategoryTag, PriorityTag, StatusTag } from "./TicketTags";

/** Vrijednost je i ključ teksta u katalogu. */
const COPY_RESULT = { DONE: "done", FAILED: "failed" } as const;
type CopyResult = (typeof COPY_RESULT)[keyof typeof COPY_RESULT];

/** Odgovor se piše u vlastitom email programu; platforma ga ne šalje. */
function ReplyActions({ ticket }: { ticket: SupportTicketDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const [copied, setCopied] = useState<CopyResult | null>(null);
  const subject = t("replySubject", { id: ticket.id, subject: ticket.subject });

  async function copyEmail(): Promise<void> {
    // Prazno pa ponovo: čitač ekrana istu poruku pročita i poslije drugog kopiranja.
    setCopied(null);
    try {
      await navigator.clipboard.writeText(ticket.email);
      setCopied(COPY_RESULT.DONE);
    } catch {
      setCopied(COPY_RESULT.FAILED);
    }
  }

  return (
    <>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={() => void copyEmail()} className={BUTTON_STYLE.secondary}>
          {t("copy.action")}
        </button>
        <a href={`mailto:${ticket.email}?subject=${encodeURIComponent(subject)}`} className={BUTTON_STYLE.secondary}>
          {t("reply")}
        </a>
      </div>
      <p role="status" className="mt-1 text-hint font-normal text-muted">
        {copied && t(`copy.${copied}`)}
      </p>
    </>
  );
}

/** Oznaka sama ne kaže da li je „Normalan“ status ili prioritet, pa čitač ekrana ispred nje čita naziv polja. */
function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span>
      <span className="sr-only">{label}: </span>
      {children}
    </span>
  );
}

/** Ono što je osoba poslala: ko, kada i šta. */
export function TicketSummary({ ticket }: { ticket: SupportTicketDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  // Zadnja promjena statusa na riješenom tiketu je ona koja ga je riješila.
  const resolved =
    ticket.status === SUPPORT_TICKET_STATUS.RESOLVED &&
    ticket.events.find(({ type }) => type === SUPPORT_TICKET_EVENT.STATUS);

  return (
    <section className="grid gap-3">
      <h3 className="font-heading font-bold wrap-anywhere">{ticket.subject}</h3>
      <p className="flex flex-wrap gap-2">
        <Labelled label={t("field.status")}>
          <StatusTag status={ticket.status} />
        </Labelled>
        <Labelled label={t("field.priority")}>
          <PriorityTag priority={ticket.priority} />
        </Labelled>
        <Labelled label={t("field.category")}>
          <CategoryTag category={ticket.category} />
        </Labelled>
      </p>
      <DetailList>
        <Detail label={t("field.sender")}>
          {ticket.sender ? fullName(ticket.sender) : t("sender.visitor")}
          {ticket.sender && <span className="block text-hint font-normal text-muted">{t("sender.hasAccount")}</span>}
        </Detail>
        <Detail label={t("field.email")}>
          {ticket.email}
          <ReplyActions ticket={ticket} />
        </Detail>
        <Detail label={t("field.createdAt")}>{formatDateTime(ticket.createdAt)}</Detail>
        {resolved && (
          <Detail label={t("field.resolved")}>
            {t("whenAndWho", { date: formatDateTime(resolved.createdAt), name: resolved.actorName })}
          </Detail>
        )}
      </DetailList>
      <div>
        <SectionTitle>{t("field.message")}</SectionTitle>
        <p className="rounded-field border border-divider bg-row px-3.5 py-2.5 wrap-anywhere whitespace-pre-wrap">
          {ticket.message}
        </p>
      </div>
    </section>
  );
}
