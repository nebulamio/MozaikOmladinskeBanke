import type { PageImage } from "@shared/validation/pageBlock.schema";
import { PageImageView } from "../../images/PageImageView";

const SIZE_STYLE = {
  small: "size-11.5 text-base",
  medium: "size-16 text-2xl",
  large: "size-20 text-3xl sm:size-28 sm:text-5xl",
} as const;

interface BankLogoProps {
  logo: PageImage | null;
  place: string;
  size: keyof typeof SIZE_STYLE;
}

/** Logo banke kao ukras uz njen naziv; banka bez loga ima prvo slovo mjesta. */
export function BankLogo({ logo, place, size }: BankLogoProps) {
  const style = `shrink-0 rounded-field ${SIZE_STYLE[size]}`;
  if (logo) return <PageImageView image={logo} alt="" className={`bg-card object-contain p-0.5 ${style}`} />;
  const [initial = ""] = [...place];
  return (
    <span aria-hidden="true" className={`grid place-items-center bg-initials font-heading font-bold text-brand-deep ${style}`}>
      {initial.toLocaleUpperCase()}
    </span>
  );
}
