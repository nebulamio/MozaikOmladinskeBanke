import { useMutation } from "@tanstack/react-query";
import type { CallDetails } from "@shared/api/callContract";
import { GRANT_TYPE } from "@shared/constants/bank.const";
import { CALL_DEFAULT, CALL_STATUS } from "@shared/constants/call.const";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { callSchema, type CallFormValues, type CallInput } from "@shared/validation/call.schema";
import { useApiForm } from "../../../components/form/useApiForm";

interface CallFormOptions {
  /** Izostavljeno za novi poziv. */
  call?: CallDetails;
  /** Godina koju novi poziv dobija; prazno kad je nijedna banka nema. */
  defaultYear?: number;
  save: (input: CallInput) => Promise<unknown>;
  onSaved: (title: string) => Promise<void>;
}

const text = (value: number | null | undefined, fallback: number) => String(value ?? fallback);

/** Ista forma za novi poziv i uređivanje. Polja koja plavi poziv nema ostaju u formi, a shema ih za njega zanemari. */
export function useCallForm({ call, defaultYear, save, onSaved }: CallFormOptions) {
  // Kroz `useMutation`, da istekla sesija i oduzeto pravo odmah osvježe prijavu i spisak prava.
  const { mutateAsync } = useMutation({ mutationFn: save });
  return useApiForm<CallFormValues, CallInput>({
    schema: callSchema,
    defaultValues: {
      title: call?.title ?? "",
      slug: call?.slug ?? "",
      description: call?.description ?? "",
      grantType: call?.grantType ?? GRANT_TYPE.ORANGE,
      year: (call?.year ?? defaultYear)?.toString() ?? "",
      status: call?.status ?? CALL_STATUS.SCHEDULED,
      isStatusAutomatic: call?.isStatusAutomatic ?? true,
      image: call?.image ?? null,
      applicationStartAt: call?.applicationStartAt ?? "",
      applicationEndAt: call?.applicationEndAt ?? "",
      crowdfundingStartAt: call?.crowdfundingStartAt ?? "",
      crowdfundingEndAt: call?.crowdfundingEndAt ?? "",
      isBankCrowdfundingAllowed: call?.isBankCrowdfundingAllowed ?? false,
      activityStartDate: call?.activityStartDate ?? "",
      activityEndDate: call?.activityEndDate ?? "",
      reportDeadlineDays: call ? (call.reportDeadlineDays?.toString() ?? "") : String(CALL_DEFAULT.REPORT_DEADLINE_DAYS),
      minTeamMembers: text(call?.minTeamMembers, CALL_DEFAULT.MIN_TEAM_MEMBERS),
      maxTeamMembers: text(call?.maxTeamMembers, CALL_DEFAULT.MAX_TEAM_MEMBERS),
      minAge: text(call?.minAge, CALL_DEFAULT.MIN_AGE),
      maxAge: text(call?.maxAge, CALL_DEFAULT.MAX_AGE),
      supportUrl: call?.supportUrl ?? "",
      bankIds: call?.bankIds ?? [],
    },
    onSubmit: async (input) => {
      await mutateAsync(input);
      await onSaved(input.title);
    },
    fieldByErrorKey: {
      [ErrorKey.CALL.SLUG_TAKEN]: "slug",
      [ErrorKey.CALL.BANK_NOT_ELIGIBLE]: "bankIds",
      [ErrorKey.IMAGE.NOT_FOUND]: "image",
    },
  });
}

export type CallForm = ReturnType<typeof useCallForm>;
