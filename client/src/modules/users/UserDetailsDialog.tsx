import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SCREEN } from "@shared/access/catalog";
import type { UserDetails } from "@shared/api/accessContract";
import type { CurrentUser } from "@shared/api/authContract";
import { PASSWORD_RESET_LINK_TTL_HOURS } from "@shared/constants/authCode.const";
import { ACCOUNT_STATE } from "@shared/constants/user.const";
import { getApiErrorMessage } from "../../api/getApiErrorMessage";
import { queryKeys } from "../../api/queryKeys";
import { Alert } from "../../components/ui/Alert";
import { BUTTON_STYLE } from "../../components/ui/buttonStyles";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Dialog } from "../../components/ui/Dialog";
import { LoadError } from "../../components/ui/LoadError";
import { LoadingState } from "../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../i18n/namespaces";
import { fullName } from "../access/fullName";
import { useMyAccess } from "../access/useMyAccess";
import { useScreenTexts } from "../access/useScreenTexts";
import { ACCOUNT_ACTION, ACCOUNT_ACTION_RULE, type AccountAction } from "./accountActions";
import { AccessHistory } from "./components/AccessHistory";
import { UserDetailsList } from "./UserDetailsList";
import { fetchUserDetails } from "./users.api";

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

interface UserDetailsDialogProps {
  user: CurrentUser;
  /** Račun je obrisan, pa se panel zatvara. */
  onDeleted: (name: string) => void;
  onClose: () => void;
}

export function UserDetailsDialog({ user, onDeleted, onClose }: UserDetailsDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { title: screenTitle } = useScreenTexts(SCREEN.USERS);
  const queryClient = useQueryClient();
  const { data: access } = useMyAccess();
  const [confirmed, setConfirmed] = useState<AccountAction | null>(null);
  const [done, setDone] = useState<AccountAction | null>(null);
  const { data: details, error, refetch } = useQuery({
    queryKey: queryKeys.users.details(user.id),
    queryFn: () => fetchUserDetails(user.id),
  });

  // Dugme koje je otvorilo potvrdu poslije radnje nestaje (npr. „Suspenduj“ postaje „Aktiviraj“), pa fokus ide na poruku.
  const doneMessage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (done) doneMessage.current?.focus();
  }, [done]);

  const name = details ? fullName(details) : fullName(user);
  const email = details?.email ?? user.email;
  const actions = details
    ? offeredActions(details, access?.user.id).filter((action) => access?.actions.includes(ACCOUNT_ACTION_RULE[action].right))
    : [];

  async function finish(finished: AccountAction): Promise<void> {
    if (finished === ACCOUNT_ACTION.DELETE) return onDeleted(name);
    await queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    // Dok je potvrda otvorena, čitač ekrana ne vidi dijalog ispod, pa poruka mora doći tek poslije nje.
    flushSync(() => setConfirmed(null));
    setDone(finished);
  }

  return (
    <>
      <Dialog
        title={name}
        eyebrow={screenTitle}
        layout="panel"
        onClose={onClose}
        footer={
          actions.length > 0 &&
          actions.map((action) => (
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
          ))
        }
      >
        <div ref={doneMessage} tabIndex={-1} className="outline-none">
          <Alert tone="success">{done && t(`${done}.done`)}</Alert>
        </div>
        {details ? (
          <>
            <Alert tone="error">{error && getApiErrorMessage(error)}</Alert>
            <UserDetailsList details={details} />
            <AccessHistory userId={user.id} />
          </>
        ) : error ? (
          <LoadError error={error} onRetry={() => void refetch()} />
        ) : (
          <LoadingState />
        )}
      </Dialog>
      {confirmed && (
        <ConfirmDialog
          title={t(`${confirmed}.title`)}
          text={t(`${confirmed}.text`, { name, email, id: user.id, hours: PASSWORD_RESET_LINK_TTL_HOURS })}
          confirmLabel={t(`${confirmed}.action`)}
          isDangerous={ACCOUNT_ACTION_RULE[confirmed].isDangerous}
          onConfirm={() => ACCOUNT_ACTION_RULE[confirmed].send(user.id)}
          onDone={() => finish(confirmed)}
          onClose={() => setConfirmed(null)}
        />
      )}
    </>
  );
}
