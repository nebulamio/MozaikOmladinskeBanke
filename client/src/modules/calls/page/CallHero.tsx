import { useTranslation } from "react-i18next";
import type { PublicCallDetails } from "@shared/api/callContract";
import { CALL_STATUS, callPath, type CallStatus } from "@shared/constants/call.const";
import { LockIcon } from "../../../components/ui/icons";
import { usePageHeadingFocus } from "../../../components/ui/PageTitle";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { PageImageView } from "../../images/PageImageView";
import { useIsEditing } from "../../public-pages/editor/PageContentContext";
import { GRANT_TAG_STYLE } from "../../../components/ui/grantStyles";
import { CallActions } from "./CallActions";
import { CallStats } from "./CallStats";
import { LockedNotice } from "./LockedNotice";

const CHIP_STYLE = "inline-flex items-center gap-1.5 rounded-chip px-2.5 py-0.5 text-hint font-semibold";

const STATUS_STYLE: Record<CallStatus, string> = {
  [CALL_STATUS.SCHEDULED]: "bg-warning-soft text-warning",
  [CALL_STATUS.OPEN]: "bg-success-soft text-success",
  [CALL_STATUS.CLOSED]: "bg-on-navy text-ink",
};

/** Uvod stranice: tamnoplava ploča s podacima poziva, fotografija i tri brojke. */
export function CallHero({ call }: { call: PublicCallDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_PAGE);
  const isEditing = useIsEditing();
  const { status, grantType, year, title, description, image } = call;
  // U uređivanju jedini `h1` drži `PageEditor`.
  const TitleTag = isEditing ? "h2" : "h1";
  const heading = usePageHeadingFocus(callPath(call.slug));

  return (
    <div className="grid gap-2 pb-10 @4xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] @4xl:pt-3 @4xl:pb-11">
      <div className="flex min-w-0 flex-col justify-center rounded-shell bg-navy p-5 text-on-brand sm:p-10 @4xl:min-h-100">
        {isEditing && <LockedNotice />}
        <ul className="flex flex-wrap items-center gap-1.5">
          <li className={`${CHIP_STYLE} ${STATUS_STYLE[status]}`}>
            {status === CALL_STATUS.CLOSED && <LockIcon className="size-3.5" />}
            {t(`status.${status}`)}
          </li>
          <li className={`${CHIP_STYLE} ${GRANT_TAG_STYLE[grantType]}`}>{t(`grantType.${grantType}`)}</li>
          <li className={CHIP_STYLE}>{year}</li>
        </ul>
        <TitleTag
          ref={isEditing ? undefined : heading}
          tabIndex={isEditing ? undefined : -1}
          className="mt-4.5 font-heading text-3xl leading-tight font-bold tracking-tight text-balance wrap-anywhere outline-none sm:text-display"
        >
          {title}
        </TitleTag>
        {description && <p className="mt-3.5 text-lg whitespace-pre-line text-on-navy wrap-anywhere">{description}</p>}
        <CallActions call={call} />
      </div>
      {image ? (
        <div className="relative min-h-65 overflow-hidden rounded-shell">
          <PageImageView image={image} alt="" className="absolute inset-0 size-full object-cover" />
        </div>
      ) : (
        <div aria-hidden="true" className={`hidden rounded-shell @4xl:block ${GRANT_TAG_STYLE[grantType]}`} />
      )}
      <CallStats call={call} />
    </div>
  );
}
