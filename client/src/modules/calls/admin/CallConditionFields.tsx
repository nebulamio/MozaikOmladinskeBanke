import { useTranslation } from "react-i18next";
import { GRANT_TYPE, type GrantType } from "@shared/constants/bank.const";
import { CALL_AGE_MAX, CALL_SUPPORT_URL_MAX_LENGTH, CALL_TEAM_MEMBERS_MAX } from "@shared/constants/call.const";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { CallField } from "./CallField";
import type { CallForm } from "./useCallForm";

const TEAM_LENGTH = String(CALL_TEAM_MEMBERS_MAX).length;
const AGE_LENGTH = String(CALL_AGE_MAX).length;

/** Ko se može prijaviti. Plavi poziv nema tim ni gornju granicu godina. */
export function CallConditionFields({ callForm, grantType }: { callForm: CallForm; grantType: GrantType }) {
  const { t } = useTranslation(I18N_NAMESPACE.CALLS);
  const isOrange = grantType === GRANT_TYPE.ORANGE;
  const number = { callForm, isRequired: true, inputMode: "numeric" } as const;
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {isOrange && (
        <>
          <CallField {...number} name="minTeamMembers" label={t("field.minTeamMembers")} maxLength={TEAM_LENGTH} />
          <CallField
            {...number}
            name="maxTeamMembers"
            label={t("field.maxTeamMembers")}
            maxLength={TEAM_LENGTH}
            deps={["minTeamMembers"]}
          />
        </>
      )}
      <CallField {...number} name="minAge" label={t("field.minAge")} maxLength={AGE_LENGTH} />
      {isOrange && (
        <CallField {...number} name="maxAge" label={t("field.maxAge")} maxLength={AGE_LENGTH} deps={["minAge"]} />
      )}
      <CallField
        callForm={callForm}
        name="supportUrl"
        label={t("field.supportUrl")}
        type="url"
        maxLength={CALL_SUPPORT_URL_MAX_LENGTH}
        hint={t("form.supportHint")}
        className="sm:col-span-full"
      />
    </div>
  );
}
