import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { z } from "zod";
import type { QuizBank, QuizEmailCheck, QuizOutcome } from "@shared/api/quizContract";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { quizEmailSchema, type QuizEmailInput } from "@shared/validation/quizSubmission.schema";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { Field } from "../../../components/form/Field";
import { SelectInput } from "../../../components/form/SelectInput";
import { SubmitButton } from "../../../components/form/SubmitButton";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE, TEXT_LINK_STYLE } from "../../../components/ui/buttonStyles";
import { formatDate } from "../../../i18n/formatDate";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { EmailField } from "../../auth/components/EmailField";
import { withReturnPath } from "../../auth/useReturnAfterSignIn";
import { useContentHeadingTag } from "../../public-pages/content/HeadingLevel";
import { checkQuizEmail } from "../quizzes.api";
import { getLastBankId, rememberBankId } from "./lastBank";
import { ResultBox } from "./ResultBox";
import { useCurrentPath } from "./useCurrentPath";

/** Osoba je popunjavala kviz, pa je prijava, odjava ili istek sesije prekinuo. */
export function KeptAnswers() {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  return <p className="text-muted">{t("keptAnswers")}</p>;
}

interface AccountStepProps {
  isSignedIn: boolean;
  /** Osoba odlazi s kviza i vratiće se. */
  onLeave: () => void;
}

/** Kviz traži račun ili lične podatke na računu; poslije toga se osoba vraća ovdje. */
export function AccountStep({ isSignedIn, onLeave }: AccountStepProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  const path = useCurrentPath();
  if (isSignedIn) {
    return (
      <>
        <p>{t("completeProfile.text")}</p>
        <Link href={withReturnPath(CLIENT_ROUTE.COMPLETE_PROFILE, path)} onClick={onLeave} className={BUTTON_STYLE.primary}>
          {t("completeProfile.action")}
        </Link>
      </>
    );
  }
  return (
    <>
      <p>{t("signIn.text")}</p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href={withReturnPath(CLIENT_ROUTE.SIGN_IN, path)} onClick={onLeave} className={BUTTON_STYLE.primary}>
          {t("signIn.action")}
        </Link>
        <Link href={withReturnPath(CLIENT_ROUTE.REGISTER, path)} onClick={onLeave} className={TEXT_LINK_STYLE}>
          {t("signIn.register")}
        </Link>
      </div>
    </>
  );
}

interface AlreadyCompletedProps {
  /** Posjetilac ne vidi ni datum ni rezultat, jer može upisati tuđi email. */
  submission: (QuizOutcome & { createdAt: string }) | null;
  onAgain: () => void;
}

export function AlreadyCompleted({ submission, onAgain }: AlreadyCompletedProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  const Heading = useContentHeadingTag();
  return (
    <>
      <Heading className="font-semibold">{t("already.title")}</Heading>
      {submission && (
        <>
          <p className="text-muted">{t("already.submittedAt", { date: formatDate(submission.createdAt) })}</p>
          <ResultBox outcome={submission} />
        </>
      )}
      <button type="button" onClick={onAgain} className={BUTTON_STYLE.primary}>
        {t("already.again")}
      </button>
    </>
  );
}

const bankChoiceSchema = z.object({ bankId: z.string().min(1, { error: ErrorKey.VALIDATION.BANK_REQUIRED }) });
type BankChoice = z.infer<typeof bankChoiceSchema>;

export function BankStep({ banks, onChosen }: { banks: readonly QuizBank[]; onChosen: (bankId: number) => void }) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  const { t: tBanks } = useTranslation(I18N_NAMESPACE.BANKS);
  const { form, submit, errorOf, isPending } = useApiForm<BankChoice, BankChoice>({
    schema: bankChoiceSchema,
    defaultValues: { bankId: getLastBankId(banks)?.toString() ?? "" },
    onSubmit: async ({ bankId }) => {
      rememberBankId(bankId);
      onChosen(Number(bankId));
    },
  });
  return (
    <form noValidate onSubmit={submit}>
      <Field label={t("bank.label")} error={errorOf("bankId")}>
        {(field) => (
          <SelectInput
            {...field}
            aria-label={undefined}
            placeholder={t("bank.choose")}
            options={banks.map(({ id, place }) => ({ value: String(id), label: tBanks("name", { place }) }))}
            {...form.register("bankId")}
          />
        )}
      </Field>
      <SubmitButton isPending={isPending}>{t("next")}</SubmitButton>
    </form>
  );
}

interface EmailStepProps {
  slug: string;
  onChecked: (email: string, check: QuizEmailCheck) => void;
}

export function EmailStep({ slug, onChecked }: EmailStepProps) {
  const { t } = useTranslation(I18N_NAMESPACE.QUIZ_PAGE);
  const { mutateAsync } = useMutation({ mutationFn: (input: QuizEmailInput) => checkQuizEmail(slug, input) });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<QuizEmailInput, QuizEmailInput>({
    schema: quizEmailSchema,
    defaultValues: { email: "" },
    onSubmit: async (input) => onChecked(input.email, await mutateAsync(input)),
  });
  return (
    <form noValidate onSubmit={submit}>
      <Alert tone="error">{alertMessage}</Alert>
      <EmailField registration={form.register("email")} error={errorOf("email")} />
      <SubmitButton isPending={isPending}>{t("next")}</SubmitButton>
    </form>
  );
}
