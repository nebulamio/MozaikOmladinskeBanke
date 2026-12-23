import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { BUDGET_FIELDS } from "@shared/constants/bankYearFields.const";
import type { BankYearBudget } from "@shared/validation/bankYear.schema";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { useYearBudgetForm } from "../useBankYearForms";
import { BudgetPlan } from "./BudgetPlan";
import { YearField } from "./YearField";
import { YearForm } from "./YearForm";

interface YearBudgetTabProps {
  budget: BankYearBudget;
  save: (budget: BankYearBudget) => Promise<void>;
  onDirtyChange: (isDirty: boolean) => void;
}

export function YearBudgetTab({ budget, save, onDirtyChange }: YearBudgetTabProps) {
  const { t } = useTranslation(I18N_NAMESPACE.BANKS);
  const yearForm = useYearBudgetForm({ saved: budget, save });
  const values = useWatch({ control: yearForm.form.control });
  return (
    <YearForm
      submit={yearForm.submit}
      isPending={yearForm.isPending}
      isDirty={yearForm.form.formState.isDirty}
      alertMessage={yearForm.alertMessage}
      onUndo={() => yearForm.form.reset()}
      onDirtyChange={onDirtyChange}
    >
      <BudgetPlan
        values={values}
        renderAmount={(source, category) => (
          <YearField
            form={yearForm}
            name={BUDGET_FIELDS[source][category]}
            label={t(`budget.category.${category}`)}
            inputMode="decimal"
          />
        )}
      />
    </YearForm>
  );
}
