import { useController, type Path, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { CITY_MAX_LENGTH, GENDER } from "@shared/constants/user.const";
import type { UpdateProfileInput } from "@shared/validation/account.schema";
import { normalizePhone } from "@shared/validation/phone";
import { Field } from "../../../components/form/Field";
import { FieldGroup } from "../../../components/form/FieldGroup";
import { OptionCard } from "../../../components/form/OptionCard";
import { TextInput } from "../../../components/form/TextInput";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { BirthDateSelects } from "../../auth/components/BirthDateSelects";
import type { ProfileFormInput } from "../profileForm";

const GENDERS = Object.values(GENDER);

interface ProfilePersonalFieldsProps {
  form: UseFormReturn<ProfileFormInput, unknown, UpdateProfileInput>;
  errorOf: (name: Path<ProfileFormInput>) => string | undefined;
}

/** Lični podaci iz registracije, s istim pravilima; pripadnost grupama se ovdje ne mijenja. */
export function ProfilePersonalFields({ form, errorOf }: ProfilePersonalFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const { register, control, setValue } = form;
  // Redoslijed registracije određuje na koje neispravno polje ide fokus.
  const phone = register("personal.phone", {
    onBlur: (event: { target: { value: string } }) => setValue("personal.phone", normalizePhone(event.target.value)),
  });
  const city = register("personal.city");
  const birthDate = useController({ control, name: "personal.birthDate" });
  const gender = register("personal.gender");

  return (
    <>
      <Field label={t("field.phone")} error={errorOf("personal.phone")}>
        {(field) => (
          <TextInput {...field} type="tel" autoComplete="tel" placeholder={t("field.phonePlaceholder")} {...phone} />
        )}
      </Field>
      <Field label={t("field.city")} error={errorOf("personal.city")}>
        {(field) => <TextInput {...field} autoComplete="address-level2" maxLength={CITY_MAX_LENGTH} {...city} />}
      </Field>
      <FieldGroup label={t("field.birthDate")} error={errorOf("personal.birthDate")} className="sm:col-span-2">
        {(groupControl) => (
          <BirthDateSelects
            ref={birthDate.field.ref}
            onChange={birthDate.field.onChange}
            defaultValue={birthDate.field.value}
            control={groupControl}
          />
        )}
      </FieldGroup>
      <FieldGroup label={t("field.gender")} error={errorOf("personal.gender")} className="sm:col-span-2">
        {(groupControl) => (
          <div className="flex flex-wrap gap-2">
            {GENDERS.map((value) => (
              <OptionCard
                key={value}
                type="radio"
                value={value}
                label={t(`gender.${value}`)}
                {...groupControl}
                {...gender}
              />
            ))}
          </div>
        )}
      </FieldGroup>
    </>
  );
}
