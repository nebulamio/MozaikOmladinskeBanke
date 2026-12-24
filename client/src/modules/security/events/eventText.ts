import type { TFunction } from "i18next";
import type { SecurityEventListItem } from "@shared/api/securityContract";
import { SECURITY_EVENT_TYPE } from "@shared/constants/securityEvent.const";
import { displayRange } from "@shared/security/ipRange";
import { countryLabel } from "../../../i18n/countryLabel";
import type { I18N_NAMESPACE } from "../../../i18n/namespaces";

type SecurityT = TFunction<typeof I18N_NAMESPACE.SECURITY>;

/** Na šta se događaj odnosi, uz naziv vrste. Prazno kad su podaci obrisani zajedno s računom osobe. */
export function describeEvent({ type, metadata }: SecurityEventListItem, t: SecurityT): string | null {
  const { range, previousRange, countryCode, domain, attempts } = metadata;
  switch (type) {
    case SECURITY_EVENT_TYPE.LOGIN_FAILED:
    case SECURITY_EVENT_TYPE.SUSPENDED_LOGIN_ATTEMPT:
      return null;
    case SECURITY_EVENT_TYPE.ADDRESS_AUTO_BLOCKED:
      return attempts === undefined ? null : t("event.attempts", { count: attempts });
    case SECURITY_EVENT_TYPE.COUNTRY_REJECTED:
    case SECURITY_EVENT_TYPE.COUNTRY_ALLOWED:
    case SECURITY_EVENT_TYPE.COUNTRY_REMOVED:
      return countryCode === undefined ? null : countryLabel(countryCode);
    case SECURITY_EVENT_TYPE.REGISTRATION_BLOCKED:
    case SECURITY_EVENT_TYPE.DOMAIN_BLOCKED:
    case SECURITY_EVENT_TYPE.DOMAIN_UNBLOCKED:
      return domain ?? null;
    case SECURITY_EVENT_TYPE.ADDRESS_REJECTED:
    case SECURITY_EVENT_TYPE.BLOCK_CREATED:
    case SECURITY_EVENT_TYPE.BLOCK_UPDATED:
    case SECURITY_EVENT_TYPE.BLOCK_REMOVED:
    case SECURITY_EVENT_TYPE.EXCEPTION_CREATED:
    case SECURITY_EVENT_TYPE.EXCEPTION_UPDATED:
    case SECURITY_EVENT_TYPE.EXCEPTION_REMOVED: {
      if (range === undefined) return null;
      const isMoved = previousRange !== undefined && previousRange !== range;
      return isMoved
        ? t("event.rangeChanged", { from: displayRange(previousRange), to: displayRange(range) })
        : displayRange(range);
    }
    default:
      return type satisfies never;
  }
}
