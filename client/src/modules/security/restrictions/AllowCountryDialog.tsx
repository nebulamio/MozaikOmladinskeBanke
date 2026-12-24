import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { SCREEN } from "@shared/access/catalog";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { allowedCountrySchema, type AllowedCountryInput } from "@shared/validation/security.schema";
import { queryKeys } from "../../../api/queryKeys";
import { Field } from "../../../components/form/Field";
import { FormDialog } from "../../../components/form/FormDialog";
import { SelectInput } from "../../../components/form/SelectInput";
import { useApiForm } from "../../../components/form/useApiForm";
import { countryOptions } from "../../../i18n/countryLabel";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useScreenTexts } from "../../access/useScreenTexts";
import { allowCountry, fetchAllowedCountryCodes } from "../security.api";

interface AllowCountryDialogProps {
  onSaved: (code: string) => void;
  onClose: () => void;
}

export function AllowCountryDialog({ onSaved, onClose }: AllowCountryDialogProps) {
  const { t } = useTranslation(I18N_NAMESPACE.SECURITY);
  const { title: screenTitle } = useScreenTexts(SCREEN.SECURITY_RESTRICTIONS);
  const { data: allowedCodes = [] } = useQuery({
    queryKey: queryKeys.security.allowedCountryCodes,
    queryFn: fetchAllowedCountryCodes,
  });
  const { mutateAsync } = useMutation({ mutationFn: allowCountry });
  const { form, submit, errorOf, isPending, alertMessage } = useApiForm<AllowedCountryInput, AllowedCountryInput>({
    schema: allowedCountrySchema,
    defaultValues: { code: "" },
    onSubmit: async (input) => {
      await mutateAsync(input);
      onSaved(input.code);
    },
    fieldByErrorKey: { [ErrorKey.SECURITY.COUNTRY_ALREADY_ALLOWED]: "code" },
  });

  return (
    <FormDialog
      title={t("country.create")}
      eyebrow={screenTitle}
      onSubmit={submit}
      isPending={isPending}
      alertMessage={alertMessage}
      onClose={onClose}
    >
      <Field label={t("field.country")} error={errorOf("code")}>
        {(control) => (
          <SelectInput
            {...control}
            {...form.register("code")}
            aria-label={undefined}
            placeholder={t("country.choose")}
            options={countryOptions().filter(({ value }) => !allowedCodes.includes(value))}
          />
        )}
      </Field>
    </FormDialog>
  );
}
