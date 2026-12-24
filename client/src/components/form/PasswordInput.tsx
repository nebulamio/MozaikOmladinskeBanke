import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";
import { useTranslation } from "react-i18next";
import { EyeIcon, EyeOffIcon } from "../ui/icons";
import { TextInput } from "./TextInput";
import { INPUT_STYLE } from "./inputStyles";

type PasswordInputProps = Omit<ComponentPropsWithoutRef<"input">, "type" | "className">;

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(props, ref) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <TextInput
        ref={ref}
        {...props}
        type={isVisible ? "text" : "password"}
        autoCapitalize="none"
        spellCheck={false}
        className={`${INPUT_STYLE} pr-touch`}
      />
      <button
        type="button"
        aria-label={isVisible ? t("password.hide") : t("password.show")}
        onClick={() => setIsVisible((current) => !current)}
        className="absolute inset-y-0 right-0 flex w-touch items-center justify-center rounded-field text-muted hover:text-ink"
      >
        {isVisible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
});
