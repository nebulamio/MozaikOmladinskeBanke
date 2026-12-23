import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { SOCIAL_CATEGORY, type SocialCategory } from "@shared/constants/user.const";
import type { GroupControlProps } from "../../../components/form/FieldGroup";
import { OptionCard } from "../../../components/form/OptionCard";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

const CATEGORIES = Object.values(SOCIAL_CATEGORY);

/** „Ništa od navedenog“ isključuje ostale, i obrnuto. */
function toggleCategory(selected: readonly SocialCategory[], category: SocialCategory): SocialCategory[] {
  if (selected.includes(category)) return selected.filter((item) => item !== category);
  if (category === SOCIAL_CATEGORY.NONE) return [category];
  return [...selected.filter((item) => item !== SOCIAL_CATEGORY.NONE), category];
}

interface SocialCategoryOptionsProps {
  value: readonly SocialCategory[];
  onChange: (categories: SocialCategory[]) => void;
  control: GroupControlProps;
}

export const SocialCategoryOptions = forwardRef<HTMLInputElement, SocialCategoryOptionsProps>(
  function SocialCategoryOptions({ value, onChange, control }, ref) {
    const { t } = useTranslation(I18N_NAMESPACE.AUTH);
    return (
      <>
        {CATEGORIES.map((category, index) => (
          <OptionCard
            key={category}
            ref={index === 0 ? ref : undefined}
            type="checkbox"
            label={t(`socialCategory.${category}`)}
            {...control}
            checked={value.includes(category)}
            onChange={() => onChange(toggleCategory(value, category))}
          />
        ))}
      </>
    );
  },
);
