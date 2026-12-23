import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { SOCIAL_CATEGORY, type SocialCategory } from "@shared/constants/user.const";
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
  isInvalid: boolean;
}

export const SocialCategoryOptions = forwardRef<HTMLInputElement, SocialCategoryOptionsProps>(
  function SocialCategoryOptions({ value, onChange, isInvalid }, ref) {
    const { t } = useTranslation(I18N_NAMESPACE.AUTH);
    return (
      <>
        {CATEGORIES.map((category, index) => (
          <OptionCard
            key={category}
            ref={index === 0 ? ref : undefined}
            type="checkbox"
            label={t(`socialCategory.${category}`)}
            aria-invalid={isInvalid}
            checked={value.includes(category)}
            onChange={() => onChange(toggleCategory(value, category))}
          />
        ))}
      </>
    );
  },
);
