import { useId } from "react";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { bankSlugFromPlace } from "@shared/banks/bankSlug";
import {
  BANK_ADDRESS_MAX_LENGTH,
  BANK_CODE_MAX_LENGTH,
  BANK_PLACE_MAX_LENGTH,
  BANK_STATUS,
  MUNICIPALITY_TYPE,
  bankPath,
} from "@shared/constants/bank.const";
import { SLUG_MAX_LENGTH } from "@shared/constants/slug.const";
import { Field } from "../../../components/form/Field";
import { INPUT_STYLE } from "../../../components/form/inputStyles";
import { SelectInput } from "../../../components/form/SelectInput";
import { TextInput } from "../../../components/form/TextInput";
import { useFollowingSlug } from "../../../components/form/useFollowingSlug";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import type { BankForm } from "../useBankForm";

const YEAR_LENGTH = 4;

export function BankFields({ bankForm: { form, errorOf, isNew } }: { bankForm: BankForm }) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const { register, control } = form;
  const prefixId = useId();
  const slug = useWatch({ control, name: "slug" });
  const followPlace = useFollowingSlug(form, bankSlugFromPlace);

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
              {...register("place", { onChange: (event) => isNew && followPlace(event.target.value) })}
            />
          </div>
        )}
      </Field>
      <Field
        label={t("field.slug")}
        error={errorOf("slug")}
        description={slug && <p className="text-hint wrap-anywhere text-muted">{bankPath(slug)}</p>}
        className="sm:col-span-full"
      >
        {(field) => (
          <TextInput
            {...field}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={SLUG_MAX_LENGTH}
            {...register("slug")}
          />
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
