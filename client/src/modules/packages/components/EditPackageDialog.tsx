import { useLayoutEffect } from "react";
import { useTranslation } from "react-i18next";
import type { PackageListItem } from "@shared/api/accessContract";
import { isTeamRoleAction } from "@shared/access/catalog";
import { isTeamRolePackage } from "@shared/constants/package.const";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { updatePackage } from "../packages.api";
import { usePackageDetails } from "../usePackageDetails";
import { usePackageForm } from "../usePackageForm";
import { PackageFormDialog } from "./PackageFormDialog";

interface EditPackageDialogProps {
  item: PackageListItem;
  onSaved: (name: string) => void;
  onClose: () => void;
}

export function EditPackageDialog({ item, onSaved, onClose }: EditPackageDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PACKAGES);
  const { data, error, refetch } = usePackageDetails(item.id);
  const packageForm = usePackageForm({ name: item.name, save: (input) => updatePackage(item.id, input), onSaved });

  const isTeamRole = isTeamRolePackage(item.systemKey);

  const { reset } = packageForm.form;
  // Prije crtanja, da se izbor ni na tren ne pokaže prazan.
  useLayoutEffect(() => {
    if (!data) return;
    // Akciju koju paket uloge više ne prima forma ne nudi, pa je ne smije ni poslati; prvo čuvanje je uklanja.
    reset({ name: data.name, actions: isTeamRole ? data.actions.filter(isTeamRoleAction) : data.actions });
  }, [data, reset, isTeamRole]);

  return (
    <PackageFormDialog
      title={t("dialog.edit", { name: item.name })}
      packageForm={packageForm}
      isNameReadOnly={!data || item.systemKey !== null}
      nameNote={item.systemKey !== null && t("form.nameLocked")}
      isTeamRole={isTeamRole}
      isLoading={!data}
      fallback={error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />}
      onClose={onClose}
    />
  );
}
