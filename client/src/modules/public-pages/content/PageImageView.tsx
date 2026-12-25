import type { PageImage } from "@shared/validation/pageBlock.schema";
import { imageUrl } from "../../images/images.api";
import { BUILT_IN_IMAGE_URL } from "./builtInImages.const";

interface PageImageViewProps {
  image: PageImage;
  /** Prazno = ukras. */
  alt: string;
  className?: string;
}

export function PageImageView({ image: { id, width, height }, alt, className }: PageImageViewProps) {
  const src = BUILT_IN_IMAGE_URL.get(id) ?? imageUrl(id);
  return <img src={src} width={width} height={height} alt={alt} loading="lazy" className={className} />;
}
