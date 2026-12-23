import { useId } from "react";
import { useTranslation } from "react-i18next";
import {
  BANK_ADDRESS_MAX_LENGTH,
  BANK_CODE_MAX_LENGTH,
  BANK_PLACE_MAX_LENGTH,
  BANK_STATUS,
  MUNICIPALITY_TYPE,
} from "@shared/constants/bank.const";
import { Field } from "../../../components/form/Field";
import { INPUT_STYLE } from "../../../components/form/inputStyles";
import { SelectInput } from "../../../components/form/SelectInput";
import { TextInput } from "../../../components/form/TextInput";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import type { BankForm } from "../useBankForm";

const YEAR_LENGTH = 4;

export function BankFields({ form, errorOf }: Pick<BankForm, "form" | "errorOf">) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const { register } = form;
  const prefixId = useId();

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label={t("field.name")} error={errorOf("place")} className="sm:col-span-full">
        {(field) => (
          <div className="flex">
            <span
              id={prefixId}
              className="flex shrink-0 items-center rounded-l-field border border-r-0 border-field bg-soft px-3 text-muted"
            >
              {t("namePrefix")}
            </span>
            <TextInput
              {...field}
              aria-describedby={[prefixId, field["aria-describedby"]].filter(Boolean).join(" ")}
              autoComplete="off"
              maxLength={BANK_PLACE_MAX_LENGTH}
              className={`${INPUT_STYLE} rounded-l-none`}
              {...register("place")}
            />
          </div>
        )}
      </Field>
      <Field label={t("field.municipalityType")} error={errorOf("municipalityType")}>
        {(field) => (
          <SelectInput
            {...field}
            aria-label={undefined}
            placeholder={t("form.selectType")}
            options={Object.values(MUNICIPALITY_TYPE).map((type) => ({ value: type, label: t(`municipalityType.${type}`) }))}
            {...register("municipalityType")}
          />
        )}
      </Field>
      <Field label={t("field.status")} error={errorOf("status")}>
        {(field) => (
          <SelectInput
            {...field}
            aria-label={undefined}
            placeholder={t("form.selectStatus")}
            options={Object.values(BANK_STATUS).map((status) => ({ value: status, label: t(`status.${status}`) }))}
            {...register("status")}
          />
        )}
      </Field>
      <Field label={t("field.code")} error={errorOf("code")} isRequired={false}>
        {(field) => (
          <TextInput
            {...field}
            aria-required={undefined}
            autoComplete="off"
            maxLength={BANK_CODE_MAX_LENGTH}
            className={`${INPUT_STYLE} uppercase`}
            {...register("code")}
          />
        )}
      </Field>
      <Field label={t("field.foundedYear")} error={errorOf("foundedYear")} isRequired={false}>
        {(field) => (
          <TextInput
            {...field}
            aria-required={undefined}
            autoComplete="off"
            inputMode="numeric"
            maxLength={YEAR_LENGTH}
            {...register("foundedYear")}
          />
        )}
      </Field>
      <Field label={t("field.address")} error={errorOf("address")} isRequired={false} className="sm:col-span-full">
        {(field) => (
          <TextInput
            {...field}
            aria-required={undefined}
            autoComplete="off"
            maxLength={BANK_ADDRESS_MAX_LENGTH}
            {...register("address")}
          />
        )}
      </Field>
    </div>
  );
}
