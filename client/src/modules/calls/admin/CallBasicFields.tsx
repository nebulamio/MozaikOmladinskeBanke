import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { slugFromTitle } from "@shared/calls/callSlug";
import { GRANT_TYPE } from "@shared/constants/bank.const";
import {
  CALL_DESCRIPTION_MAX_LENGTH,
  CALL_SLUG_MAX_LENGTH,
  CALL_STATUS,
  CALL_TITLE_MAX_LENGTH,
  callPath,
} from "@shared/constants/call.const";
import { Field } from "../../../components/form/Field";
import { SelectInput } from "../../../components/form/SelectInput";
import { TextArea } from "../../../components/form/TextArea";
import { TextInput } from "../../../components/form/TextInput";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { CallCheckbox } from "./CallCheckbox";
import { CallField, CallHint } from "./CallField";
import { CallImageField } from "./CallImageField";
import type { CallForm } from "./useCallForm";

interface CallBasicFieldsProps {
  callForm: CallForm;
  /** Godine koje se nude, od najnovije. */
  years: readonly number[];
  /** Novi poziv: adresa stranice prati naslov dok je osoba sama ne promijeni. */
  isNew: boolean;
}

export function CallBasicFields({ callForm, years, isNew }: CallBasicFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.CALLS);
  const { form, errorOf, isPending } = callForm;
  const { register, control } = form;
  const [slug, isStatusAutomatic] = useWatch({ control, name: ["slug", "isStatusAutomatic"] });

  function followTitle(title: string): void {
    if (!isNew || form.getFieldState("slug").isDirty) return;
    form.setValue("slug", slugFromTitle(title), { shouldValidate: form.formState.isSubmitted });
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label={t("field.title")} error={errorOf("title")} className="sm:col-span-full">
        {(field) => (
          <TextInput
            {...field}
            autoComplete="off"
            readOnly={isPending}
            maxLength={CALL_TITLE_MAX_LENGTH}
            {...register("title", { onChange: (event) => followTitle(event.target.value) })}
          />
        )}
      </Field>
      <CallField
        callForm={callForm}
        name="slug"
        label={t("field.slug")}
        isRequired
        maxLength={CALL_SLUG_MAX_LENGTH}
        hint={typeof slug === "string" && slug ? callPath(slug) : undefined}
        className="sm:col-span-full"
      />
      <Field label={t("field.description")} error={errorOf("description")} className="sm:col-span-full">
        {(field) => (
          <TextArea
            {...field}
            aria-required="true"
            readOnly={isPending}
            maxLength={CALL_DESCRIPTION_MAX_LENGTH}
            {...register("description")}
          />
        )}
      </Field>
      <Field label={t("field.grantType")} error={errorOf("grantType")}>
        {(field) => (
          <SelectInput
            {...field}
            aria-label={undefined}
            placeholder={t("form.selectType")}
            options={Object.values(GRANT_TYPE).map((type) => ({ value: type, label: t(`grantTypeOption.${type}`) }))}
            {...register("grantType")}
          />
        )}
      </Field>
      <Field label={t("field.year")} error={errorOf("year")}>
        {(field) => (
          <SelectInput
            {...field}
            aria-label={undefined}
            placeholder={t("form.selectYear")}
            options={years.map((year) => ({ value: String(year), label: String(year) }))}
            {...register("year")}
          />
        )}
      </Field>
      <Field
        label={t("field.status")}
        error={errorOf("status")}
        description={isStatusAutomatic === true && <CallHint>{t("form.statusHint")}</CallHint>}
      >
        {(field) => (
          <SelectInput
            {...field}
            aria-label={undefined}
            placeholder={t("form.selectStatus")}
            options={Object.values(CALL_STATUS).map((status) => ({ value: status, label: t(`status.${status}`) }))}
            {...register("status")}
          />
        )}
      </Field>
      <CallCheckbox callForm={callForm} name="isStatusAutomatic" label={t("field.isStatusAutomatic")} />
      <CallImageField callForm={callForm} />
    </div>
  );
}
