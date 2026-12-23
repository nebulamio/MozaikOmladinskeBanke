import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import type { CurrentUser } from "@shared/api/authContract";
import { Dialog } from "../../../components/ui/Dialog";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { SectionTitle } from "../../../components/ui/SectionTitle";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { ActionPicker } from "../../access/ActionPicker";
import { fullName } from "../../access/fullName";
import { useScreenTexts } from "../../access/useScreenTexts";
import { actionSources } from "../packageAccess";
import { useUserAccessDetails } from "../useUserAccessDetails";
import { PACKAGE_GRID_STYLE, PackageCard } from "./PackageCard";

export function ViewUserAccessDialog({ person, onClose }: { person: CurrentUser; onClose: () => void }) {
  const { t } = useTranslation(I18N_NAMESPACE.USER_ACCESS);
  const { title: screenTitle } = useScreenTexts(SCREEN.USER_ACCESS);
  const { data, error, refetch } = useUserAccessDetails(person.id);

  return (
    <Dialog title={t("dialog.view", { name: fullName(person) })} eyebrow={screenTitle} layout="panel" onClose={onClose}>
      <p className="mb-4 wrap-anywhere text-muted">{person.email}</p>
      {data ? (
        <div className="grid gap-6">
          <section>
            <SectionTitle>{t("field.packages")}</SectionTitle>
            <ul className={PACKAGE_GRID_STYLE}>
              {data.packages.map((item) => (
                <PackageCard key={item.id} item={item} />
              ))}
            </ul>
          </section>
          <ActionPicker selected={data.directActions} lockedBy={actionSources(data.packages)} />
        </div>
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </Dialog>
  );
}
