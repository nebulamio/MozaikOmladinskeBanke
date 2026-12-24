import { useTranslation } from "react-i18next";
import type { PageImage } from "@shared/validation/pageBlock.schema";
import { isRichTextEmpty } from "@shared/validation/richText.schema";
import { I18N_NAMESPACE } from "../../../i18n/namespaces";
import { imageUrl } from "../../images/images.api";
import { PageImageView } from "../../public-pages/content/PageImageView";
import { RichTextView } from "../../public-pages/content/RichTextView";
import { EditableRichText } from "../../public-pages/editor/EditableRichText";
import { useIsEditing } from "../../public-pages/editor/PageContentContext";
import { BAND_STYLE, BAND_TONE_STYLE } from "./callPageStyles";
import { FooterImageSlot } from "./FooterImageSlot";
import { useCallPageValue } from "./useCallPageValue";

/**
 * Slike za uži ekran i najveća širina ekrana, u pikselima, do koje svaka važi; iste granice kao u starom sistemu.
 * Od najužeg, jer browser uzima prvu koja odgovara.
 */
const NARROW_SCREENS = [
  { slot: "mobile", maxWidth: 767 },
  { slot: "tablet", maxWidth: 1024 },
] as const;

/** Mjesta za slike u uređivanju i šta posjetilac vidi dok je mjesto prazno. */
const SLOTS = [
  { slot: "desktop", emptyText: "footer.noImage" },
  { slot: "tablet", emptyText: "footer.usesDesktop" },
  { slot: "mobile", emptyText: "footer.usesDesktop" },
] as const;

/** Traka na dnu stranice, npr. logotipi partnera, i tekst ispod nje. */
export function CallFooter() {
  return useIsEditing() ? <FooterEditor /> : <FooterView />;
}

function FooterView() {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_PAGE);
  const footer = useCallPageValue("footer");
  // Shema bez slike za računar ne prima ni druge dvije.
  const desktop = footer.desktopImage;
  const hasText = !isRichTextEmpty(footer.text);
  if (!desktop && !hasText) return null;

  return (
    <section aria-label={t("footer.label")} className={`${BAND_STYLE} ${BAND_TONE_STYLE[0]} space-y-4.5 text-center`}>
      {desktop && (
        <picture className="block">
          {NARROW_SCREENS.map(({ slot, maxWidth }) => (
            <ImageSource key={slot} image={footer[`${slot}Image`] ?? desktop} maxWidth={maxWidth} />
          ))}
          <PageImageView image={desktop} alt={t("footer.imageAlt")} className="mx-auto h-auto max-w-full" />
        </picture>
      )}
      {hasText && <RichTextView value={footer.text} className="mx-auto max-w-page text-muted" />}
    </section>
  );
}

/** Slika za uži ekran. Slike trake su uvijek poslate slike, pa ih daje server (kao u `PageImageView`). */
function ImageSource({ image: { id, width, height }, maxWidth }: { image: PageImage; maxWidth: number }) {
  return <source media={`(max-width: ${maxWidth}px)`} srcSet={imageUrl(id)} width={width} height={height} />;
}

function FooterEditor() {
  const { t } = useTranslation(I18N_NAMESPACE.CALL_PAGE);
  return (
    <section className={`${BAND_STYLE} ${BAND_TONE_STYLE[0]} space-y-4`}>
      <h2 className="font-heading text-lg font-bold">{t("footer.title")}</h2>
      <ul className="grid gap-3 sm:grid-cols-3">
        {SLOTS.map(({ slot, emptyText }) => (
          <FooterImageSlot key={slot} name={`footer.${slot}Image`} label={t(`footer.${slot}`)} emptyText={t(emptyText)} />
        ))}
      </ul>
      <div className="space-y-1.5">
        <p className="font-semibold">{t("footer.text")}</p>
        <EditableRichText name="footer.text" label={t("footer.text")} />
      </div>
    </section>
  );
}
