import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { PackageListItem } from "@shared/api/accessContract";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ActionPicker } from "../../access/ActionPicker";
import { useScreenTexts } from "../../access/useScreenTexts";
import { usePackageDetails } from "../usePackageDetails";

export function ViewPackageDialog({ item, onClose }: { item: PackageListItem; onClose: () => void }) {
  const { t } = useTranslation(I18N_NAMESPACE.PACKAGES);
  const { title: screenTitle } = useScreenTexts(SCREEN.PACKAGES);
  const { data, error, refetch } = usePackageDetails(item.id);

  return (
    <Dialog title={t("dialog.view", { name: item.name })} eyebrow={screenTitle} layout="panel" onClose={onClose}>
      {data ? (
        <ActionPicker selected={data.actions} />
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </Dialog>
  );
}
