import { ErrorKey } from "@shared/constants/errorKeys.const";
import { packageSchema, type PackageInput } from "@shared/validation/access.schema";
import { useApiForm } from "../../components/form/useApiForm";

/** Ista forma za novi paket i izmjenu. */
export function usePackageForm(name: string, onSubmit: (input: PackageInput) => Promise<void>) {
  return useApiForm<PackageInput, PackageInput>({
    schema: packageSchema,
    defaultValues: { name, actions: [] },
    onSubmit,
    fieldByErrorKey: { [ErrorKey.PACKAGE.NAME_TAKEN]: "name" },
  });
}

export type PackageForm = ReturnType<typeof usePackageForm>;
