import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import type { PublicCall } from "@shared/api/callContract";
import { CALL_STATUS, callPath } from "@shared/constants/call.const";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { formatDateTime } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { CallCountdown } from "./CallCountdown";
import { CallImage } from "./CallImage";
import { CallTags } from "./CallTags";
import { FactList, FactTiles } from "./FactTiles";
import { ShareCallButton } from "./ShareCallButton";
import { useCallFacts } from "./useCallFacts";

/** Otvoren poziv ima sliku lijevo, a zakazan desno; na užem ekranu je slika uvijek prva. */
const LAYOUT = {
  imageLeft: {
    card: "@4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
    image: "@4xl:col-start-1",
    content: "@4xl:col-start-2",
  },
  imageRight: {
    card: "@4xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]",
    image: "@4xl:col-start-2",
    content: "@4xl:col-start-1",
  },
} as const;

/** Otvoren ili zakazan poziv: slika, bijela ploča s opisom i četiri kockice. */
export function CallCard({ call }: { call: PublicCall }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_LIST);
  const titleId = useId();
  const facts = useCallFacts(call);
  const { status, slug, title, description, applicationStartAt, applicationEndAt } = call;
  const isScheduled = status === CALL_STATUS.SCHEDULED;
  const layout = isScheduled ? LAYOUT.imageRight : LAYOUT.imageLeft;
  const countdownStart = isScheduled ? applicationStartAt : null;
  const action = t(`action.${status}`);

  return (
    <article aria-labelledby={titleId} className={`grid gap-2 @4xl:grid-rows-[1fr_auto] ${layout.card}`}>
      <CallImage call={call} className={`min-h-58 rounded-panel @4xl:row-span-2 @4xl:row-start-1 @4xl:min-h-95 ${layout.image}`} />
      <div
        className={`flex min-w-0 flex-col gap-3.5 rounded-panel border border-divider bg-card p-4.5 @4xl:row-start-1 @4xl:p-7 ${layout.content}`}
      >
        <CallTags grantType={call.grantType} year={call.year} />
        <h3 id={titleId} className="font-heading text-2xl leading-tight font-bold tracking-tight wrap-break-word @4xl:text-3xl">
          {title}
        </h3>
        <p className="text-base wrap-break-word text-muted">{description}</p>
        {countdownStart && <FactList facts={facts} />}
        <div className="mt-auto flex flex-wrap items-center gap-2.5">
          <Link href={callPath(slug)} aria-label={t("action.label", { action, title })} className={BUTTON_STYLE.primary}>
            {action}
          </Link>
          <ShareCallButton slug={slug} title={title} />
          {isScheduled
            ? applicationStartAt && <p className="font-semibold">{t("opensAt", { dateTime: formatDateTime(applicationStartAt) })}</p>
            : applicationEndAt && <p className="font-semibold">{t("deadline", { dateTime: formatDateTime(applicationEndAt) })}</p>}
        </div>
      </div>
      {countdownStart ? (
        <CallCountdown startAt={countdownStart} className={`@4xl:row-start-2 ${layout.content}`} />
      ) : (
        <FactTiles facts={facts} className={`@4xl:row-start-2 ${layout.content}`} />
      )}
    </article>
  );
}
