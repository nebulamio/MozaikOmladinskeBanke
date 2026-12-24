import { useQuery } from "@tanstack/react-query";
import { SCREEN } from "@shared/access/catalog";
import type { Person } from "@shared/api/authContract";
import { getApiErrorMessage } from "../../api/getApiErrorMessage";
import { queryKeys } from "../../api/queryKeys";
import { Alert } from "../../components/ui/Alert";
import { Dialog } from "../../components/ui/Dialog";
import { LoadError } from "../../components/ui/LoadError";
import { LoadingState } from "../../components/ui/LoadingState";
import { fullName } from "../access/fullName";
import { useScreenTexts } from "../access/useScreenTexts";
import { AccessHistory } from "./components/AccessHistory";
import { useAccountActions } from "./useAccountActions";
import { UserDetailsList } from "./UserDetailsList";
import { fetchUserDetails } from "./users.api";

interface UserDetailsDialogProps {
  user: Person;
  /** Račun je obrisan, pa se panel zatvara. */
  onDeleted: (name: string) => void;
  onClose: () => void;
}

/** Pregled računa čiji se podaci ovdje ne uređuju (npr. vlastiti); ostali se otvaraju olovkom. */
export function UserDetailsDialog({ user, onDeleted, onClose }: UserDetailsDialogProps) {
  const { title: screenTitle } = useScreenTexts(SCREEN.USERS);
  const {
    data: details,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.users.details(user.id),
    queryFn: () => fetchUserDetails(user.id),
  });
  const { buttons, message, confirmDialog } = useAccountActions(details, onDeleted);

  return (
    <>
      <Dialog
        title={fullName(details ?? user)}
        eyebrow={screenTitle}
        layout="panel"
        onClose={onClose}
        footer={buttons.length > 0 && buttons}
      >
        {message}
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
      {confirmDialog}
    </>
  );
}
