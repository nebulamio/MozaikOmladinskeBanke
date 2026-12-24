import type { UseFormRegisterReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { addressCount, displayRange, isTooWideRange, isWideRange, parseIpRange, type IpRange } from "@shared/security/ipRange";
import { Field } from "../../../components/form/Field";
import { TextInput } from "../../../components/form/TextInput";
import { formatCount } from "../../../i18n/formatAmount";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

interface IpRangeFieldProps {
  registration: UseFormRegisterReturn;
  /** Trenutni unos; po njemu se ispod polja vidi šta će biti obuhvaćeno. */
  value: string;
  error: string | undefined;
  /** Napomena uz polje, npr. vlastita adresa. */
  note?: string;
}

export function IpRangeField({ registration, value, error, note }: IpRangeFieldProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  return (
    <Field label={t("field.range")} error={error} description={<RangeDescription text={value} note={note} />}>
      {(control) => (
        <TextInput
          {...control}
          {...registration}
          placeholder={t("range.placeholder")}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
      )}
    </Field>
  );
}

function RangeDescription({ text, note }: { text: string; note: string | undefined }) {
  const range = parseIpRange(text);
  return (
    <div className="space-y-1 text-hint text-muted">
      {note && <p>{note}</p>}
      {/* Omotač stoji uvijek, da čitač ekrana najavi promjenu dok se kuca. */}
      <div role="status" className="space-y-1">
        {range && !isTooWideRange(range) && <Coverage range={range} isPrefixTyped={text.includes("/")} />}
      </div>
    </div>
  );
}

function Coverage({ range, isPrefixTyped }: { range: IpRange; isPrefixTyped: boolean }) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const total = addressCount(range);
  return (
    <>
      <p className="wrap-anywhere">
        {total === null
          ? t("range.covers", { range: range.cidr })
          : t("range.coversCount", { range: displayRange(range.cidr), total: formatCount(total) })}
      </p>
      {range.version === 6 && !isPrefixTyped && <p>{t("range.ipv6")}</p>}
      {isWideRange(range) && <p className="font-medium text-warning">{t("range.wide")}</p>}
    </>
  );
}
