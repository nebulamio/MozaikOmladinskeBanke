import { useId, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { GRANTABLE_ACTION_KEYS, withViewActions, type ActionKey } from "@shared/access/catalog";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { SelectInput } from "../../../components/form/SelectInput";
import { Alert } from "../../../components/ui/Alert";
import { SectionTitle } from "../../../components/ui/SectionTitle";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { usePackageOptions } from "../../access/usePackageOptions";
import { fetchUserAccess } from "../../user-access/userAccess.api";
import { createPackage, fetchPackage } from "../packages.api";
import { useActionNames } from "../useActionNames";
import { usePackageForm } from "../usePackageForm";
import { PackageFormDialog } from "./PackageFormDialog";
import { PersonSource } from "./PersonSource";

const NO_SOURCE = "";

interface CreatePackageDialogProps {
  onSaved: (name: string) => void;
  onClose: () => void;
}

/** Sve što osoba ima, iz paketa i pojedinačno. */
async function fetchAllActions(userId: number): Promise<ActionKey[]> {
  const { packages, directActions } = await fetchUserAccess(userId);
  return withViewActions([...directActions, ...packages.flatMap(({ actions }) => actions)]);
}

/** Prazan paket, kopija postojećeg ili pristupa osobe; akcije koje ima samo system admin se ne kopiraju. */
export function CreatePackageDialog({ onSaved, onClose }: CreatePackageDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PACKAGES);
  const sourceSelectId = useId();
  const [sourceId, setSourceId] = useState(NO_SOURCE);
  const options = usePackageOptions();
  const [personId, setPersonId] = useState<number>();
  const source = useMutation({ mutationFn: (load: () => Promise<ActionKey[]>) => load() });
  const nameActions = useActionNames();
  const packageForm = usePackageForm({ name: "", save: createPackage, onSaved });

  const notCopied = source.data?.filter((action) => !GRANTABLE_ACTION_KEYS.includes(action)) ?? [];

  function copyFrom(load: (() => Promise<ActionKey[]>) | null): void {
    packageForm.form.setValue("actions", []);
    if (!load) return source.reset();
    // Ove funkcije se zovu samo za zadnji izbor, pa ga raniji, sporiji odgovor ne može pregaziti.
    source.mutate(load, {
      onSuccess: (actions) =>
        packageForm.form.setValue(
          "actions",
          actions.filter((action) => GRANTABLE_ACTION_KEYS.includes(action)),
        ),
      onError: clearSources,
    });
  }

  function clearSources(): void {
    setSourceId(NO_SOURCE);
    setPersonId(undefined);
  }

  function changePackage(value: string): void {
    setSourceId(value);
    setPersonId(undefined);
    copyFrom(value === NO_SOURCE ? null : async () => (await fetchPackage(Number(value))).actions);
  }

  function changePerson(userId: number | undefined): void {
    // Nova pretraga bez izabrane osobe ne smije obrisati već kopiran paket ili ručni izbor.
    if (userId === personId) return;
    setSourceId(NO_SOURCE);
    setPersonId(userId);
    copyFrom(userId === undefined ? null : () => fetchAllActions(userId));
  }

  const sourceError = source.error ?? options.error;
  return (
    <PackageFormDialog
      title={t("dialog.create")}
      packageForm={packageForm}
      isLoading={source.isPending}
      fallback={<LoadingState />}
      onClose={onClose}
    >
      <section>
        <SectionTitle>{t("form.copy")}</SectionTitle>
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor={sourceSelectId} className="mb-1.5 block font-semibold">
              {t("form.source")}
            </label>
            <SelectInput
              id={sourceSelectId}
              aria-label={undefined}
              aria-required={undefined}
              placeholder={t("form.sourceNone")}
              options={(options.data ?? []).map(({ id, name }) => ({ value: String(id), label: name }))}
              value={sourceId}
              onChange={(event) => changePackage(event.target.value)}
            />
          </div>
          <PersonSource selectedId={personId} onSelect={changePerson} />
        </div>
        {/* Poruka ima svoj razmak ispod, a razmak između dijelova forme već daje mreža. */}
        <div className="has-[p]:-mb-4 has-[p]:pt-3">
          <Alert tone="error">{sourceError && getApiErrorMessage(sourceError)}</Alert>
          <Alert tone="info">
            {notCopied.length > 0 && t("form.notCopied", { actions: nameActions(notCopied) })}
          </Alert>
        </div>
      </section>
    </PackageFormDialog>
  );
}
