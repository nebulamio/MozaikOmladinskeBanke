import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import type { UserDetails } from "@shared/api/accessContract";
import { PASSWORD_RESET_LINK_TTL_HOURS } from "@shared/constants/authCode.const";
import { ACCOUNT_STATE } from "@shared/constants/user.const";
import { queryKeys } from "../../api/queryKeys";
import { Alert } from "../../components/ui/Alert";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { fullName } from "../access/fullName";
import { useMyAccess } from "../access/useMyAccess";
import { ACCOUNT_ACTION, ACCOUNT_ACTION_RULE, type AccountAction } from "./accountActions";

/** Radnje koje stanje računa trenutno dopušta; vlastiti račun i račun system admina se ovdje ne mijenjaju. */
function offeredActions(details: UserDetails, currentUserId: number | undefined): AccountAction[] {
  if (details.id === currentUserId || details.isSystemAdmin) return [];
  return details.state === ACCOUNT_STATE.SUSPENDED
    ? [ACCOUNT_ACTION.ACTIVATE, ACCOUNT_ACTION.DELETE]
    : [ACCOUNT_ACTION.RESET_PASSWORD, ACCOUNT_ACTION.SUSPEND, ACCOUNT_ACTION.DELETE];
}

const BUTTON_STYLE_BY_ACTION: Record<AccountAction, string> = {
  [ACCOUNT_ACTION.RESET_PASSWORD]: BUTTON_STYLE.secondary,
  [ACCOUNT_ACTION.SUSPEND]: BUTTON_STYLE.dangerOutline,
  [ACCOUNT_ACTION.ACTIVATE]: BUTTON_STYLE.primary,
  [ACCOUNT_ACTION.DELETE]: BUTTON_STYLE.dangerOutline,
};

interface AccountActions {
  /** Dugmad radnji; prazno kad nijedna nije dopuštena. */
  buttons: ReactNode[];
  /** Poruka o završenoj radnji; stoji u panelu. */
  message: ReactNode;
  /** Potvrda izabrane radnje; stoji izvan panela. */
  confirmDialog: ReactNode;
}

/** Reset lozinke, suspenzija, aktivacija i brisanje tuđeg računa: dugmad, potvrda i poruka. `details` nema dok se učitava. */
export function useAccountActions(details: UserDetails | undefined, onDeleted: (name: string) => void): AccountActions {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const queryClient = useQueryClient();
  const { data: access } = useMyAccess();
  const [confirmed, setConfirmed] = useState<AccountAction | null>(null);
  const [done, setDone] = useState<AccountAction | null>(null);

  // Dugme koje je otvorilo potvrdu poslije radnje nestaje (npr. „Suspenduj“ postaje „Aktiviraj“), pa fokus ide na poruku.
  const doneMessage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (done) doneMessage.current?.focus();
  }, [done]);

  const message = (
    <div ref={doneMessage} tabIndex={-1} className="outline-none">
      <Alert tone="success">{done && t(`${done}.done`)}</Alert>
    </div>
  );
  if (!details) return { buttons: [], message, confirmDialog: null };

  const { id, email } = details;
  const name = fullName(details);
  const actions = offeredActions(details, access?.user.id).filter((action) =>
    access?.actions.includes(ACCOUNT_ACTION_RULE[action].right),
  );

  async function finish(finished: AccountAction): Promise<void> {
    if (finished === ACCOUNT_ACTION.DELETE) return onDeleted(name);
    await queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    // Dok je potvrda otvorena, čitač ekrana ne vidi dijalog ispod, pa poruka mora doći tek poslije nje.
    flushSync(() => setConfirmed(null));
    setDone(finished);
  }

  const buttons = actions.map((action) => (
    <button
      key={action}
      type="button"
      onClick={() => {
        setDone(null);
        setConfirmed(action);
      }}
      className={BUTTON_STYLE_BY_ACTION[action]}
    >
      {t(`${action}.action`)}
    </button>
  ));
  const confirmDialog = confirmed && (
    <ConfirmDialog
      title={t(`${confirmed}.title`)}
      text={t(`${confirmed}.text`, { name, email, id, hours: PASSWORD_RESET_LINK_TTL_HOURS })}
      confirmLabel={t(`${confirmed}.action`)}
      isDangerous={ACCOUNT_ACTION_RULE[confirmed].isDangerous}
      onConfirm={() => ACCOUNT_ACTION_RULE[confirmed].send(id)}
      onDone={() => finish(confirmed)}
      onClose={() => setConfirmed(null)}
    />
  );
  return { buttons, message, confirmDialog };
}
