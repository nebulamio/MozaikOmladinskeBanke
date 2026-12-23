import { useState } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ACTION, SCREEN } from "@shared/access/catalog";
import type { CurrentUser } from "@shared/api/authContract";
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
import { useCan } from "../access/useMyAccess";
import { useScreenTexts } from "../access/useScreenTexts";
import { useCurrentUser } from "../auth/useCurrentUser";
import { fullName } from "../access/fullName";
import { UserDetailsList } from "./UserDetailsList";
import { activateUser, fetchUserDetails, suspendUser } from "./users.api";

/** Vrijednost je i ključ tekstova u katalogu. */
const STATUS_CHANGE = { SUSPEND: "suspend", ACTIVATE: "activate" } as const;
type StatusChange = (typeof STATUS_CHANGE)[keyof typeof STATUS_CHANGE];

const SEND_CHANGE: Record<StatusChange, (id: number) => Promise<void>> = {
  [STATUS_CHANGE.SUSPEND]: suspendUser,
  [STATUS_CHANGE.ACTIVATE]: activateUser,
};

interface UserDetailsDialogProps {
  user: CurrentUser;
  onClose: () => void;
}

export function UserDetailsDialog({ user, onClose }: UserDetailsDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const { title: screenTitle } = useScreenTexts(SCREEN.USERS);
  const queryClient = useQueryClient();
  const canSuspend = useCan(ACTION.USERS_SUSPEND);
  const { data: currentUser } = useCurrentUser();
  const [confirmed, setConfirmed] = useState<StatusChange | null>(null);
  const [done, setDone] = useState<StatusChange | null>(null);
  const { data: details, error, refetch } = useQuery({
    queryKey: queryKeys.users.details(user.id),
    queryFn: () => fetchUserDetails(user.id),
  });

  const name = fullName(user);
  const change: StatusChange = details?.state === ACCOUNT_STATE.SUSPENDED ? STATUS_CHANGE.ACTIVATE : STATUS_CHANGE.SUSPEND;
  const mayChangeStatus = canSuspend && details !== undefined && currentUser?.id !== user.id;

  async function finishChange(finished: StatusChange): Promise<void> {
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
          mayChangeStatus && (
            <button
              type="button"
              onClick={() => setConfirmed(change)}
              className={change === STATUS_CHANGE.SUSPEND ? BUTTON_STYLE.dangerOutline : BUTTON_STYLE.primary}
            >
              {t(`${change}.action`)}
            </button>
          )
        }
      >
        <Alert tone="success">{done && t(`${done}.done`)}</Alert>
        {details ? (
          <>
            <Alert tone="error">{error && getApiErrorMessage(error)}</Alert>
            <UserDetailsList details={details} />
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
          text={t(`${confirmed}.text`, { name })}
          confirmLabel={t(`${confirmed}.action`)}
          isDangerous={confirmed === STATUS_CHANGE.SUSPEND}
          onConfirm={() => SEND_CHANGE[confirmed](user.id)}
          onDone={() => finishChange(confirmed)}
          onClose={() => setConfirmed(null)}
        />
      )}
    </>
  );
}
