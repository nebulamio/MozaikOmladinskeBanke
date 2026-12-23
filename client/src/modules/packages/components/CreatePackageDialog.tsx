import { useId, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { SelectInput } from "../../../components/form/SelectInput";
import { Alert } from "../../../components/ui/Alert";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useMyAccess } from "../../access/useMyAccess";
import { usePackageOptions } from "../../access/usePackageOptions";
import { createPackage, fetchPackage } from "../packages.api";
import { useActionNames } from "../useActionNames";
import { usePackageForm } from "../usePackageForm";
import { PackageFormDialog } from "./PackageFormDialog";

const NO_SOURCE = "";

interface CreatePackageDialogProps {
  onSaved: (name: string) => void;
  onClose: () => void;
}

/** Prazan paket ili kopija postojećeg; kopiraju se samo akcije koje osoba i sama ima. */
export function CreatePackageDialog({ onSaved, onClose }: CreatePackageDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.PACKAGES);
  const sourceSelectId = useId();
  const [sourceId, setSourceId] = useState(NO_SOURCE);
  const options = usePackageOptions();
  const source = useMutation({ mutationFn: fetchPackage });
  const { data: access } = useMyAccess();
  const nameActions = useActionNames();
  const packageForm = usePackageForm("", async (input) => {
    await createPackage(input);
    onSaved(input.name);
  });

  const held = access?.actions ?? [];
  const notCopied = source.data?.actions.filter((action) => !held.includes(action)) ?? [];

  function changeSource(value: string): void {
    setSourceId(value);
    packageForm.form.setValue("actions", []);
    if (value === NO_SOURCE) return source.reset();
    // Ove funkcije se zovu samo za zadnji izbor, pa ga raniji, sporiji odgovor ne može pregaziti.
    source.mutate(Number(value), {
      onSuccess: ({ actions }) =>
        packageForm.form.setValue(
          "actions",
          actions.filter((action) => held.includes(action)),
        ),
      onError: () => setSourceId(NO_SOURCE),
    });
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
      <div>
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
          onChange={(event) => changeSource(event.target.value)}
        />
        {/* Poruka ima svoj razmak ispod, a razmak između dijelova forme već daje mreža. */}
        <div className="has-[p]:-mb-4 has-[p]:pt-3">
          <Alert tone="error">{sourceError && getApiErrorMessage(sourceError)}</Alert>
          <Alert tone="info">
            {notCopied.length > 0 && t("form.notCopied", { actions: nameActions(notCopied) })}
          </Alert>
        </div>
      </div>
    </PackageFormDialog>
  );
}
