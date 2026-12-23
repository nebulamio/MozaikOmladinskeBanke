import { useTranslation } from "react-i18next";
import { ACCOUNT_STATE, type AccountState } from "@shared/constants/user.const";
import { Tag } from "../../components/ui/Tag";
import { I18N_NAMESPACE } from "../../i18n/namespaces";

const TONE_BY_STATE = {
  [ACCOUNT_STATE.ACTIVE]: "success",
  [ACCOUNT_STATE.SUSPENDED]: "danger",
  [ACCOUNT_STATE.UNVERIFIED]: "neutral",
} as const satisfies Record<AccountState, string>;

export function AccountStateTag({ state }: { state: AccountState }) {
  const { t } = useTranslation(I18N_NAMESPACE.USERS);
  // Bez ovoga uska kolona prelomi oznaku usred riječi.
  return (
    <span className="whitespace-nowrap">
      <Tag tone={TONE_BY_STATE[state]}>{t(`state.${state}`)}</Tag>
    </span>
  );
}
