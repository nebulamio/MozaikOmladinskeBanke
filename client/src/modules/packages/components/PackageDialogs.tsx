import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { PackageListItem } from "@shared/api/accessContract";
import { queryKeys } from "../../../api/queryKeys";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { deletePackage } from "../packages.api";
import { CreatePackageDialog } from "./CreatePackageDialog";
import { EditPackageDialog } from "./EditPackageDialog";
import { ViewPackageDialog } from "./ViewPackageDialog";

export type OpenPackageDialog = { kind: "create" } | { kind: "view" | "edit" | "delete"; item: PackageListItem };

export interface PackageDone {
  message: string;
  /** Red paketa nestaje iz liste, a s njim i dugme na koje bi se vratio fokus. */
  isDeleted: boolean;
}

interface PackageDialogsProps {
  open: OpenPackageDialog;
  onClose: () => void;
  /** Poruka o uspjehu; dijalog se zatvara. */
  onDone: (done: PackageDone) => void;
}

export function PackageDialogs({ open, onClose, onDone }: PackageDialogsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PACKAGES);
  const queryClient = useQueryClient();

  function finish(done: PackageDone, changedKeys: readonly (readonly string[])[]): void {
    onDone(done);
    for (const queryKey of changedKeys) void queryClient.invalidateQueries({ queryKey });
  }

  switch (open.kind) {
    case "create":
      return (
        <CreatePackageDialog
          onSaved={(name) => finish({ message: t("done.created", { name }), isDeleted: false }, [queryKeys.packages.all])}
          onClose={onClose}
        />
      );
    case "view":
      return <ViewPackageDialog item={open.item} onClose={onClose} />;
    case "edit":
      return (
        <EditPackageDialog
          item={open.item}
          onSaved={(name) =>
            // Naziv i akcije paketa vide se i uz osobe koje ga imaju.
            finish({ message: t("done.updated", { name }), isDeleted: false }, [
              queryKeys.packages.all,
              queryKeys.users.all,
              queryKeys.userAccess.all,
            ])
          }
          onClose={onClose}
        />
      );
    case "delete": {
      const { id, name } = open.item;
      return (
        <ConfirmDialog
          title={t("delete.title")}
          text={t("delete.text", { name })}
          confirmLabel={t("delete.confirm")}
          isDangerous
          onConfirm={() => deletePackage(id)}
          onDone={() => finish({ message: t("done.deleted", { name }), isDeleted: true }, [queryKeys.packages.all])}
          onClose={onClose}
        />
      );
    }
    default:
      return open satisfies never;
  }
}
