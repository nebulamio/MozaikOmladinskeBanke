import { useTranslation } from "react-i18next";
import type { PublicCallDetails } from "@shared/api/callContract";
import { CALL_STATUS, callPath, type CallStatus } from "@shared/constants/call.const";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { formatDateTime } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ShareButton } from "../../public-pages/content/SharePageButton";
import { EditorInput } from "../../public-pages/editor/EditorInput";
import { EDITOR_BOX_STYLE } from "../../public-pages/editor/editorStyles";
import { useIsEditing } from "../../public-pages/editor/PageContentContext";
import { BANKS_SECTION_ID } from "./callPage.const";
import { ON_NAVY_FOCUS_STYLE } from "./callPageStyles";
import { useCallPageValue } from "./useCallPageValue";

/** Datum uz koji stoji rok: zakazan poziv navodi početak prijava, ostali kraj. */
const DEADLINE_DATE: Record<CallStatus, "applicationStartAt" | "applicationEndAt"> = {
  [CALL_STATUS.SCHEDULED]: "applicationStartAt",
  [CALL_STATUS.OPEN]: "applicationEndAt",
  [CALL_STATUS.CLOSED]: "applicationEndAt",
};

/** Dugme za prijavu, dijeljenje i rok; u uređivanju je umjesto dugmeta polje za njegov tekst. */
export function CallActions({ call }: { call: PublicCallDetails }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_PAGE);
  const { t: tPages } = useTranslation(I18N_NAMESPACE.PUBLIC_PAGES);
  const isEditing = useIsEditing();
  const buttonLabel = useCallPageValue("buttonLabel");
  const deadlineAt = call[DEADLINE_DATE[call.status]];
  // Dugme vodi na banke poziva, pa ga bez njih nema.
  const canApply = call.status === CALL_STATUS.OPEN && call.banks.length > 0;

  return (
    // `ShareButton` ovdje nosi svoj razmak iznad dugmeta.
    <div className={`space-y-3 ${isEditing ? "mt-7" : "mt-3"}`}>
      {isEditing ? (
        <div className={`max-w-xs ${EDITOR_BOX_STYLE}`}>
          <EditorInput name="buttonLabel" label={tPages("field.buttonLabel")} placeholder={t("apply")} isOptional />
        </div>
      ) : (
        // Dugmad dijele isti red: prijava lijevo, a „Podijeli“ desno, preko cijele širine, da njegova kartica ima mjesta.
        // Na mobitelu je „Podijeli“ u redu ispod, da dug tekst dugmeta za prijavu ima cijelu širinu.
        // Druga kolona čuva mjesto dugmetu „Podijeli“, da ga dug tekst dugmeta za prijavu ne prekrije.
        <div className="grid grid-cols-[minmax(0,1fr)_8rem] items-end">
          {canApply && (
            <a
              href={`#${BANKS_SECTION_ID}`}
              className={`z-5 col-start-1 row-start-1 max-w-full max-sm:col-span-full justify-self-start px-5 py-2 text-center text-base wrap-anywhere ${BUTTON_STYLE.accent} ${ON_NAVY_FOCUS_STYLE}`}
            >
              {buttonLabel || t("apply")}
            </a>
          )}
          <div className="col-span-full row-start-2 min-w-0 text-ink sm:row-start-1">
            <ShareButton path={callPath(call.slug)} title={call.title} className="pt-4" />
          </div>
        </div>
      )}
      {deadlineAt && <p className="font-semibold">{t(`deadline.${call.status}`, { date: formatDateTime(deadlineAt) })}</p>}
    </div>
  );
}
