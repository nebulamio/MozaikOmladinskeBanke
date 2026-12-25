import { useMutation } from "@tanstack/react-query";
import type { z } from "zod";
import type { BankDetails } from "@shared/api/bankContract";
import { BANK_STATUS, MUNICIPALITY_TYPE } from "@shared/constants/bank.const";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { bankSchema, type BankInput } from "@shared/validation/bank.schema";
import { useApiForm } from "../../components/form/useApiForm";

type BankFormValues = z.input<typeof bankSchema>;

interface BankFormOptions {
  /** Izostavljeno za novu banku. */
  bank?: BankDetails;
  save: (input: BankInput) => Promise<unknown>;
  onSaved: (place: string) => Promise<void>;
}

/** Ista forma za novu banku i uređivanje. */
export function useBankForm({ bank, save, onSaved }: BankFormOptions) {
  // Kroz `useMutation`, da istekla sesija i oduzeto pravo odmah osvježe prijavu i spisak prava.
  const { mutateAsync } = useMutation({ mutationFn: save });
  const bankForm = useApiForm<BankFormValues, BankInput>({
    schema: bankSchema,
    defaultValues: {
      place: bank?.place ?? "",
      slug: bank?.slug ?? "",
      municipalityType: bank?.municipalityType ?? MUNICIPALITY_TYPE.CITY,
      code: bank?.code ?? "",
      status: bank?.status ?? BANK_STATUS.IN_PREPARATION,
      foundedYear: bank?.foundedYear?.toString() ?? "",
      address: bank?.address ?? "",
    },
    onSubmit: async (input) => {
      await mutateAsync(input);
      await onSaved(input.place);
    },
    fieldByErrorKey: {
      [ErrorKey.BANK.PLACE_TAKEN]: "place",
      [ErrorKey.BANK.CODE_TAKEN]: "code",
      [ErrorKey.BANK.SLUG_TAKEN]: "slug",
    },
  });
  return { ...bankForm, isNew: bank === undefined };
}

export type BankForm = ReturnType<typeof useBankForm>;
