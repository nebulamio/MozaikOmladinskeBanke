import { useId } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { NotificationPreferences } from "@shared/api/accountContract";
import { getApiErrorMessage } from "../../../api/getApiErrorMessage";
import { queryKeys } from "../../../api/queryKeys";
import { Switch } from "../../../components/form/Switch";
import { Alert } from "../../../components/ui/Alert";
import { LoadError } from "../../../components/ui/LoadError";
import { LoadingState } from "../../../components/ui/LoadingState";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { fetchNotificationPreferences, updateNotificationPreferences } from "../account.api";

/** Koje obavijesti osoba prima; izmjena se čuva čim se prekidač pomjeri. */
export function NotificationPreferencesCard() {
  const { t } = useTranslation(I18N_NAMESPACE.ACCOUNT);
  const titleId = useId();
  const { data: preferences, error, refetch } = useQuery({
    queryKey: queryKeys.account.notificationPreferences,
    queryFn: fetchNotificationPreferences,
  });

  return (
    <section aria-labelledby={titleId} className="mt-4 rounded-panel border border-divider bg-card p-4 shadow-panel sm:p-6">
      <h2 id={titleId} className="mb-2 font-heading text-lg font-bold">
        {t("notifications.title")}
      </h2>
      {preferences && <PreferenceSwitches preferences={preferences} />}
      {!preferences && (error ? <LoadError error={error} onRetry={() => void refetch()} /> : <LoadingState />)}
    </section>
  );
}

function PreferenceSwitches({ preferences }: { preferences: NotificationPreferences }) {
  const { t } = useTranslation(I18N_NAMESPACE.ACCOUNT);
  const queryClient = useQueryClient();
  const queryKey = queryKeys.account.notificationPreferences;
  const { mutate, variables, isPending, isSuccess, error } = useMutation({
    mutationFn: updateNotificationPreferences,
    onSuccess: (_result, saved) => queryClient.setQueryData<NotificationPreferences>(queryKey, saved),
    onError: () => queryClient.invalidateQueries({ queryKey }),
  });
  // Dok se čuva, prekidač već stoji na novom mjestu; ako čuvanje ne uspije, vrati se.
  const shown = isPending ? variables : preferences;

  function change(changed: Partial<NotificationPreferences>): void {
    if (!isPending) mutate({ ...preferences, ...changed });
  }

  return (
    <>
      <div className="divide-y divide-divider">
        <SwitchRow
          label={t("notifications.inApp")}
          hint={t("notifications.inAppHint")}
          isOn={shown.notifInApp}
          isPending={isPending}
          onChange={(notifInApp) => change({ notifInApp })}
        />
        <SwitchRow
          label={t("notifications.email")}
          hint={t("notifications.emailHint")}
          isOn={shown.notifEmail}
          isPending={isPending}
          onChange={(notifEmail) => change({ notifEmail })}
        />
      </div>
      <div className="mt-3">
        <Alert tone="error">{!isPending && error && getApiErrorMessage(error)}</Alert>
        <Alert tone="success">{isSuccess && t("notifications.saved")}</Alert>
      </div>
    </>
  );
}

interface SwitchRowProps {
  label: string;
  hint: string;
  isOn: boolean;
  isPending: boolean;
  onChange: (isOn: boolean) => void;
}

function SwitchRow({ label, hint, isOn, isPending, onChange }: SwitchRowProps) {
  const hintId = useId();
  return (
    <label className="flex min-h-touch cursor-pointer items-center justify-between gap-4 py-3">
      <span className="min-w-0">
        <span className="block font-semibold">{label}</span>
        <span id={hintId} className="block text-hint text-muted">
          {hint}
        </span>
      </span>
      <Switch
        aria-label={label}
        aria-describedby={hintId}
        // `aria-disabled` umjesto `disabled`: prekidač zadržava fokus dok se izmjena čuva.
        aria-disabled={isPending}
        checked={isOn}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}
