import { useTranslation } from "react-i18next";
import type { CurrentUser } from "@shared/api/authContract";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ActionPicker } from "../../access/ActionPicker";
import { PackageTags } from "../../access/PackageTags";
import { fullName } from "../../access/fullName";
import { actionSources } from "../packageAccess";
import { useUserAccessDetails } from "../useUserAccessDetails";

export function ViewUserAccessDialog({ person, onClose }: { person: CurrentUser; onClose: () => void }) {
  const { t } = useTranslation(I18N_NAMESPACE.USER_ACCESS);
  const { data, error, refetch } = useUserAccessDetails(person.id);

  return (
    <Dialog title={t("dialog.view", { name: fullName(person) })} width="page" onClose={onClose}>
      <p className="mb-4 wrap-anywhere text-muted">{person.email}</p>
      {data ? (
        <div className="grid gap-4">
          <section>
            <h3 className="mb-1.5 font-heading font-bold">{t("field.packages")}</h3>
            <PackageTags packages={data.packages} />
          </section>
          <ActionPicker
            selected={data.directActions}
            onChange={() => undefined}
            lockedBy={actionSources(data.packages)}
            editable={[]}
          />
        </div>
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </Dialog>
  );
}
