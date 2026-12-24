import { useId, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { confirmPasswordSchema, type ConfirmPasswordInput } from "@shared/validation/account.schema";
import { CLIENT_ROUTE } from "../../../app/clientRoutes.const";
import { Field } from "../../../components/form/Field";
import { PasswordInput } from "../../../components/form/PasswordInput";
import { useApiForm } from "../../../components/form/useApiForm";
import { Alert } from "../../../components/ui/Alert";
import { BUTTON_STYLE } from "../../../components/ui/buttonStyles";
import { Dialog } from "../../../components/ui/Dialog";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useSetCurrentUser } from "../../auth/useCurrentUser";
import { deactivateAccount } from "../account.api";

/** Potvrda lozinkom; poslije deaktivacije prozor to potvrdi, a zatvaranje vodi na javnu početnu. */
export function DeactivateDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation(I18N_NAMESPACE.ACCOUNT);
  const { t: tCommon } = useTranslation();
  const [, navigate] = useLocation();
  const setCurrentUser = useSetCurrentUser();
  const formId = useId();
  const [isDone, setIsDone] = useState(false);
  // Kroz `useMutation`, da istekla sesija odmah osvježi prijavu.
  const { mutateAsync } = useMutation({ mutationFn: deactivateAccount });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<ConfirmPasswordInput, ConfirmPasswordInput>({
    schema: confirmPasswordSchema,
    defaultValues: { password: "" },
    onSubmit: async (input) => {
      await mutateAsync(input);
      setIsDone(true);
    },
    fieldByErrorKey: { [ErrorKey.ACCOUNT.PASSWORD_INCORRECT]: "password" },
  });

  /** Server je već ugasio sesije; ovdje se samo čisti stanje u browseru. */
  async function leave(): Promise<void> {
    navigate(CLIENT_ROUTE.LANDING, { replace: true });
    await setCurrentUser(null);
  }

  function close(): void {
    // Zahtjev koji traje se ne može povući, pa prozor ostaje dok ne stigne odgovor.
    if (isPending) return;
    if (isDone) void leave();
    else onClose();
  }

  return (
    <Dialog
      title={t("deactivate.title")}
      layout="center"
      onClose={close}
      isCloseDisabled={isPending}
      footer={
        isDone ? (
          <button type="button" onClick={close} className={BUTTON_STYLE.primary}>
            {tCommon("dialog.close")}
          </button>
        ) : (
          <>
            <button type="button" onClick={close} aria-disabled={isPending} className={BUTTON_STYLE.secondary}>
              {tCommon("dialog.cancel")}
            </button>
            <button
              type="submit"
              form={formId}
              aria-disabled={isPending}
              aria-busy={isPending}
              className={BUTTON_STYLE.danger}
            >
              {t("deactivate.action")}
            </button>
          </>
        )
      }
    >
      <Alert tone="error">{alertMessage}</Alert>
      <Alert tone="success">{isDone && t("deactivate.done")}</Alert>
      {!isDone && (
        <>
          <p className="mb-4 wrap-anywhere">{t("deactivate.text")}</p>
          <form id={formId} noValidate onSubmit={submit}>
            <Field label={t("deactivate.password")} error={errorOf("password")}>
              {(field) => <PasswordInput {...field} autoComplete="current-password" {...form.register("password")} />}
            </Field>
          </form>
        </>
      )}
    </Dialog>
  );
}
