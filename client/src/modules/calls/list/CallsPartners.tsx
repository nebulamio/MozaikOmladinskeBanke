import { useTranslation } from "react-i18next";
import desktopImage from "../../../assets/calls/partners-desktop.webp";
import mobileImage from "../../../assets/calls/partners-mobile.webp";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";

/** Slike iz starog sistema s njihovim veličinama u pikselima; široka važi od granice na kojoj ju je i stari prikazivao. */
const IMAGE = {
  mobile: { src: mobileImage, width: 1601, height: 701 },
  desktop: { src: desktopImage, width: 2400, height: 500, minScreenWidth: 1024 },
} as const;

/** Logotipi partnera i općina na dnu liste poziva; stoje uvijek, i kad poziva nema. */
export function CallsPartners() {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_LIST);
  const { mobile, desktop } = IMAGE;
  return (
    <picture className="block py-10">
      <source
        media={`(min-width: ${desktop.minScreenWidth}px)`}
        srcSet={desktop.src}
        width={desktop.width}
        height={desktop.height}
      />
      <img
        src={mobile.src}
        width={mobile.width}
        height={mobile.height}
        alt={t("partners")}
        loading="lazy"
        className="h-auto w-full object-contain"
      />
    </picture>
  );
}
