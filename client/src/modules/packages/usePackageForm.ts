import { useMutation } from "@tanstack/react-query";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { packageSchema, type PackageInput } from "@shared/validation/access.schema";
import { useApiForm } from "../../components/form/useApiForm";

interface PackageFormOptions {
  name: string;
  save: (input: PackageInput) => Promise<unknown>;
  onSaved: (name: string) => void;
}

/** Ista forma za novi paket i izmjenu. */
export function usePackageForm({ name, save, onSaved }: PackageFormOptions) {
  // Kroz `useMutation`, da istekla sesija i oduzeto pravo odmah osvježe prijavu i spisak prava.
  const { mutateAsync } = useMutation({ mutationFn: save });
  return useApiForm<PackageInput, PackageInput>({
    schema: packageSchema,
    defaultValues: { name, actions: [] },
    onSubmit: async (input) => {
      await mutateAsync(input);
      onSaved(input.name);
    },
    fieldByErrorKey: { [ErrorKey.PACKAGE.NAME_TAKEN]: "name" },
  });
}

export type PackageForm = ReturnType<typeof usePackageForm>;
