import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import type { PublicCall } from "@shared/api/callContract";
import { callPath } from "@shared/constants/call.const";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { LockIcon } from "../../../components/ui/icons";
import { formatDate } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { CallImage } from "./CallImage";
import { CallTags } from "./CallTags";
import { ShareCallButton } from "./ShareCallButton";

/** Zatvoren poziv: sve je sivo, a preko crno-bijele slike stoji traka „Zatvoreno“. */
export function ClosedCallRow({ call }: { call: PublicCall }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_LIST);
  const titleId = useId();
  const { slug, title, description, applicationEndAt } = call;
  const action = t(`action.${call.status}`);
  return (
    <article
      aria-labelledby={titleId}
      className="grid items-center gap-x-5 gap-y-3 rounded-panel border border-divider bg-soft p-3 @2xl:grid-cols-[--spacing(48)_minmax(0,1fr)_auto]"
    >
      <div className="relative">
        <CallImage call={call} isClosed className="h-32 rounded-field" />
        <p className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 rounded-b-field bg-muted px-2 py-1.5 text-sm font-semibold text-on-brand">
          <LockIcon className="size-4" />
          {t("closed.ribbon")}
        </p>
      </div>
      <div className="min-w-0 space-y-2">
        <CallTags grantType={call.grantType} year={call.year} isClosed />
        <h3 id={titleId} className="font-heading text-lg leading-snug font-semibold tracking-tight wrap-break-word text-muted">
          {title}
        </h3>
        <p className="wrap-break-word text-muted">{description}</p>
        {applicationEndAt && <p className="font-semibold text-muted">{t("closed.endedAt", { date: formatDate(applicationEndAt) })}</p>}
      </div>
      <div className="flex items-center gap-2">
        <Link
          href={callPath(slug)}
          aria-label={t("action.label", { action, title })}
          className={`${BUTTON_STYLE.secondary} flex-1 not-hover:bg-card`}
        >
          {action}
        </Link>
        <ShareCallButton slug={slug} title={title} className="not-hover:bg-card" />
      </div>
    </article>
  );
}
