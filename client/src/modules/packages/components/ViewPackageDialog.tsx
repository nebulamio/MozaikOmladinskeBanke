import { useTranslation } from "react-i18next";
import type { PackageListItem } from "@shared/api/accessContract";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ActionPicker } from "../../access/ActionPicker";
import { usePackageDetails } from "../usePackageDetails";

export function ViewPackageDialog({ item, onClose }: { item: PackageListItem; onClose: () => void }) {
  const { t } = useTranslation(I18N_NAMESPACE.PACKAGES);
  const { data, error, refetch } = usePackageDetails(item.id);

  return (
    <Dialog title={t("dialog.view", { name: item.name })} width="page" onClose={onClose}>
      {data ? (
        <ActionPicker selected={data.actions} onChange={() => undefined} editable={[]} />
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </Dialog>
  );
}
