import { useController, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { CITY_MAX_LENGTH, GENDER } from "@shared/constants/user.const";
import type { RegisterInput } from "@shared/validation/auth.schema";
import { normalizePhone } from "@shared/validation/phone";
import { Field } from "../../../components/form/Field";
import { FieldGroup } from "../../../components/form/FieldGroup";
import { OptionCard } from "../../../components/form/OptionCard";
import { TextInput } from "../../../components/form/TextInput";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import type { RegisterFormInput } from "../registerForm";
import { BirthDateSelects } from "./BirthDateSelects";
import { SocialCategoryOptions } from "./SocialCategoryOptions";

const GENDERS = Object.values(GENDER);

interface PersonalFieldsProps {
  form: UseFormReturn<RegisterFormInput, unknown, RegisterInput>;
  errorOf: (name: keyof RegisterFormInput) => string | undefined;
}

export function PersonalFields({ form, errorOf }: PersonalFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const { register, control, setValue } = form;
  // Redoslijed registracije određuje na koje neispravno polje ide fokus.
  const phone = register("phone", {
    onBlur: (event: { target: { value: string } }) => setValue("phone", normalizePhone(event.target.value)),
  });
  const city = register("city");
  const birthDate = useController({ control, name: "birthDate" });
  const gender = register("gender");
  const socialCategories = useController({ control, name: "socialCategories" });
  const genderError = errorOf("gender");

  return (
    <>
      <Field label={t("field.phone")} error={errorOf("phone")}>
        {(field) => (
          <TextInput {...field} type="tel" autoComplete="tel" placeholder={t("field.phonePlaceholder")} {...phone} />
        )}
      </Field>
      <Field label={t("field.city")} error={errorOf("city")}>
        {(field) => <TextInput {...field} autoComplete="address-level2" maxLength={CITY_MAX_LENGTH} {...city} />}
      </Field>
      <FieldGroup label={t("field.birthDate")} error={errorOf("birthDate")} className="sm:col-span-2">
        <BirthDateSelects
          ref={birthDate.field.ref}
          onChange={birthDate.field.onChange}
          isInvalid={birthDate.fieldState.invalid}
        />
      </FieldGroup>
      <FieldGroup label={t("field.gender")} error={genderError} className="sm:col-span-2">
        <div className="flex flex-wrap gap-2">
          {GENDERS.map((value) => (
            <OptionCard
              key={value}
              type="radio"
              value={value}
              label={t(`gender.${value}`)}
              aria-invalid={Boolean(genderError)}
              {...gender}
            />
          ))}
        </div>
      </FieldGroup>
      <FieldGroup
        label={t("field.socialCategories")}
        hint={t("field.socialCategoriesHint")}
        error={errorOf("socialCategories")}
        className="sm:col-span-2"
      >
        <SocialCategoryOptions
          ref={socialCategories.field.ref}
          value={socialCategories.field.value}
          onChange={socialCategories.field.onChange}
          isInvalid={socialCategories.fieldState.invalid}
        />
      </FieldGroup>
    </>
  );
}
