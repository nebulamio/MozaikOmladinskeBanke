import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { SupportTicketAttachment } from "@shared/api/supportContract";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { TEXT_LINK_STYLE } from "../../components/ui/buttonStyles";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { attachmentUrl } from "./support.api";

function AttachmentCard({ url, attachment }: { url: string; attachment: SupportTicketAttachment }) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  const [hasFailed, setHasFailed] = useState(false);
  const { fileName } = attachment;

  return (
    <li className="min-w-0 overflow-hidden rounded-field border border-divider bg-row">
      {hasFailed ? (
        <p role="alert" className="flex h-32 items-center justify-center px-3 text-center text-hint text-danger">
          {t("attachment.failed", { name: fileName })}
        </p>
      ) : (
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={t("attachment.open", { name: fileName })}>
          <img src={url} alt="" onError={() => setHasFailed(true)} className="h-32 w-full bg-card object-contain" />
        </a>
      )}
      <div className="flex min-h-10 items-center justify-between gap-2 px-3">
        <span className="min-w-0 truncate text-hint text-muted" title={fileName}>
          {fileName}
        </span>
        {!hasFailed && (
          <a href={url} download={fileName} aria-label={t("attachment.download", { name: fileName })} className={TEXT_LINK_STYLE}>
            {t("attachment.downloadShort")}
          </a>
        )}
      </div>
    </li>
  );
}

interface TicketAttachmentsProps {
  ticketId: number;
  attachments: readonly SupportTicketAttachment[];
}

export function TicketAttachments({ ticketId, attachments }: TicketAttachmentsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SUPPORT);
  if (attachments.length === 0) return null;
  return (
    <section>
      <SectionTitle>{t("field.attachments")}</SectionTitle>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {attachments.map((attachment) => (
          <AttachmentCard key={attachment.id} url={attachmentUrl(ticketId, attachment.id)} attachment={attachment} />
        ))}
      </ul>
    </section>
  );
}
