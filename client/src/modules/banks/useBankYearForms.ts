import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { z } from "zod";
import type { BankYear } from "@shared/api/bankContract";
import {
  bankYearBudgetSchema,
  bankYearDetailsSchema,
  type BankYearBudget,
  type BankYearDetails,
} from "@shared/validation/bankYear.schema";
import { queryKeys } from "../../api/queryKeys";
import { useApiForm } from "../../components/form/useApiForm";
import { updateBankYearBudget, updateBankYearDetails, type BankYearRef } from "./banks.api";
import { toDetailsValues, toFieldTexts } from "./yearFormValues";

interface YearFormOptions<T> {
  saved: T;
  save: (input: T) => Promise<unknown>;
}

export function useYearDetailsForm({ saved, save }: YearFormOptions<BankYearDetails>) {
  const { mutateAsync } = useMutation({ mutationFn: save });
  const yearForm = useApiForm<z.input<typeof bankYearDetailsSchema>, BankYearDetails>({
    schema: bankYearDetailsSchema,
    defaultValues: toDetailsValues(saved),
    onSubmit: async (input) => {
      await mutateAsync(input);
      // Poslije čuvanja forma kreće od sačuvanog, pa više nema izmjena.
      yearForm.form.reset(toDetailsValues(input));
    },
  });
  return yearForm;
}
export type YearDetailsForm = ReturnType<typeof useYearDetailsForm>;

export function useYearBudgetForm({ saved, save }: YearFormOptions<BankYearBudget>) {
  const { mutateAsync } = useMutation({ mutationFn: save });
  const yearForm = useApiForm<z.input<typeof bankYearBudgetSchema>, BankYearBudget>({
    schema: bankYearBudgetSchema,
    defaultValues: toFieldTexts(saved),
    onSubmit: async (input) => {
      await mutateAsync(input);
      yearForm.form.reset(toFieldTexts(input));
    },
  });
  return yearForm;
}
export type YearBudgetForm = ReturnType<typeof useYearBudgetForm>;

/** Čuvanje dijela godine; nova verzija ostaje u memoriji, pa se može odmah nastaviti s uređivanjem. */
export function useSaveBankYear(ref: BankYearRef, version: number) {
  const queryClient = useQueryClient();

  function remember(changed: Partial<BankYear>): void {
    queryClient.setQueryData<BankYear>(queryKeys.banks.year(ref.id, ref.year), (current) => current && { ...current, ...changed });
  }

  return {
    saveDetails: async (details: BankYearDetails) =>
      remember({ details, ...(await updateBankYearDetails(ref, { ...details, version })) }),
    saveBudget: async (budget: BankYearBudget) =>
      remember({ budget, ...(await updateBankYearBudget(ref, { ...budget, version })) }),
  };
}
