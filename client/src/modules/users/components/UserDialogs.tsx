import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { UserListItem } from "@shared/api/accessContract";
import { queryKeys } from "../../../api/queryKeys";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { UserDetailsDialog } from "../UserDetailsDialog";
import { CreateUserDialog } from "./CreateUserDialog";
import { EditUserDialog } from "./EditUserDialog";

export type OpenUserDialog = { kind: "create" } | { kind: "view" | "edit"; user: UserListItem };

export interface UserDone {
  message: string;
  /** Red osobe nestaje iz liste, a s njim i dugme na koje bi se vratio fokus. */
  isDeleted: boolean;
}

interface UserDialogsProps {
  open: OpenUserDialog;
  onClose: () => void;
  /** Poruka o uspjehu; dijalog se zatvara. */
  onDone: (done: UserDone) => void;
}

export function UserDialogs({ open, onClose, onDone }: UserDialogsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  const queryClient = useQueryClient();

  /** Ime i email osobe stoje i na ekranima pristupa, banaka i timova. */
  function finish(done: UserDone, changedKeys: readonly (readonly string[])[]): void {
    onDone(done);
    for (const queryKey of changedKeys) void queryClient.invalidateQueries({ queryKey });
  }
  const everyPersonList = [queryKeys.users.all, queryKeys.userAccess.all, queryKeys.userBanks.lists, queryKeys.bankTeam.all];

  switch (open.kind) {
    case "create":
      return (
        <CreateUserDialog
          onSaved={(name) => finish({ message: t("create.done", { name }), isDeleted: false }, everyPersonList)}
          onClose={onClose}
        />
      );
    case "edit":
      return (
        <EditUserDialog
          user={open.user}
          onSaved={(name) => finish({ message: t("update.done", { name }), isDeleted: false }, everyPersonList)}
          onClose={onClose}
        />
      );
    case "view":
      return (
        <UserDetailsDialog
          user={open.user}
          onDeleted={(name) =>
            // Brisanje skida i pakete, banke i timove, pa se mijenjaju i njihovi brojevi.
            finish({ message: t("delete.done", { name }), isDeleted: true }, [
              ...everyPersonList,
              queryKeys.packages.all,
              queryKeys.banks.lists,
            ])
          }
          onClose={onClose}
        />
      );
    default:
      return open satisfies never;
  }
}
