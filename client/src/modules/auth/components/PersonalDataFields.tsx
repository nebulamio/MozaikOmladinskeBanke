import { useController, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { CITY_MAX_LENGTH, GENDER } from "@shared/constants/user.const";
import type { PersonalData } from "@shared/validation/account.schema";
import { normalizePhone } from "@shared/validation/phone";
import { Field } from "../../../components/form/Field";
import { FieldGroup } from "../../../components/form/FieldGroup";
import { OptionCard } from "../../../components/form/OptionCard";
import { TextInput } from "../../../components/form/TextInput";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { BirthDateSelects } from "./BirthDateSelects";

const GENDERS = Object.values(GENDER);

interface PersonalDataForm {
  personal: PersonalData;
}

interface PersonalDataFieldsProps {
  errorOf: (name: `personal.${keyof PersonalData}`) => string | undefined;
  /** Osoba mijenja svoje podatke, pa ih browser smije sam ponuditi. */
  isOwnData?: boolean;
}

/** Izmjena ličnih podataka iz registracije, vlastitih ili tuđih; pripadnost grupama se ne mijenja. Forma dolazi iz `FormProvider`. */
export function PersonalDataFields({ errorOf, isOwnData = false }: PersonalDataFieldsProps) {
  const { t } = useTranslation(I18N_NAMESPACE.AUTH);
  const { register, control, setValue } = useFormContext<PersonalDataForm>();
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
          <TextInput {...field} type="tel" autoComplete={isOwnData ? "tel" : "off"} placeholder={t("field.phonePlaceholder")} {...phone} />
        )}
      </Field>
      <Field label={t("field.city")} error={errorOf("personal.city")}>
        {(field) => <TextInput {...field} autoComplete={isOwnData ? "address-level2" : "off"} maxLength={CITY_MAX_LENGTH} {...city} />}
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
              <OptionCard key={value} type="radio" value={value} label={t(`gender.${value}`)} {...groupControl} {...gender} />
            ))}
          </div>
        )}
      </FieldGroup>
    </>
  );
}
