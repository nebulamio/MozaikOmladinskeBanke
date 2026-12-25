import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { GRANT_TYPE, type GrantType } from "@shared/constants/bank.const";
import { CALL_REPORT_DEADLINE_DAYS_MAX } from "@shared/constants/call.const";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { CallCheckbox } from "./CallCheckbox";
import { CallField } from "./CallField";
import type { CallForm } from "./useCallForm";

const DAYS_LENGTH = String(CALL_REPORT_DEADLINE_DAYS_MAX).length;

/** Vrijednost drugog polja para kao granica u izboru datuma. */
const limit = (value: unknown) => (typeof value === "string" && value !== "" ? value : undefined);

/** Rokovi poziva: tri para početak i kraj, gdje kraj ne smije biti prije početka. Crowdfunding ima samo narandžasti poziv. */
export function CallDateFields({ callForm, grantType }: { callForm: CallForm; grantType: GrantType }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALLS);
  const [applicationStartAt, applicationEndAt, crowdfundingStartAt, crowdfundingEndAt, activityStartDate, activityEndDate] =
    useWatch({
      control: callForm.form.control,
      name: [
        "applicationStartAt",
        "applicationEndAt",
        "crowdfundingStartAt",
        "crowdfundingEndAt",
        "activityStartDate",
        "activityEndDate",
      ],
    });
  const isOrange = grantType === GRANT_TYPE.ORANGE;
  const field = { callForm, type: "datetime-local" } as const;
  const day = { callForm, type: "date" } as const;

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <CallField
        {...field}
        name="applicationStartAt"
        label={t("field.applicationStartAt")}
        max={limit(applicationEndAt)}
        deps={["applicationEndAt"]}
      />
      <CallField {...field} name="applicationEndAt" label={t("field.applicationEndAt")} min={limit(applicationStartAt)} />
      {isOrange && (
        <>
          <CallField
            {...field}
            name="crowdfundingStartAt"
            label={t("field.crowdfundingStartAt")}
            max={limit(crowdfundingEndAt)}
            deps={["crowdfundingEndAt"]}
          />
          <CallField
            {...field}
            name="crowdfundingEndAt"
            label={t("field.crowdfundingEndAt")}
            min={limit(crowdfundingStartAt)}
          />
          <CallCheckbox callForm={callForm} name="isBankCrowdfundingAllowed" label={t("field.isBankCrowdfundingAllowed")} />
        </>
      )}
      <CallField
        {...day}
        name="activityStartDate"
        label={t(`field.activityStartDate.${grantType}`)}
        max={limit(activityEndDate)}
        deps={["activityEndDate"]}
      />
      <CallField
        {...day}
        name="activityEndDate"
        label={t(`field.activityEndDate.${grantType}`)}
        min={limit(activityStartDate)}
        hint={isOrange ? undefined : t("form.documentationHint")}
      />
      <CallField
        callForm={callForm}
        name="reportDeadlineDays"
        label={t("field.reportDeadlineDays")}
        isRequired
        inputMode="numeric"
        maxLength={DAYS_LENGTH}
        className="sm:col-span-full"
      />
    </div>
  );
}
