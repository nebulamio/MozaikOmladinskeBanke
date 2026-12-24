import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import type { PageImage } from "@shared/validation/pageBlock.schema";
import { BUILT_IN_IMAGE_URL } from "./builtInImages.const";

interface PageImageViewProps {
  image: PageImage;
  /** Prazno = ukras. */
  alt: string;
  className?: string;
}

export function PageImageView({ image: { id, width, height }, alt, className }: PageImageViewProps) {
  const src = BUILT_IN_IMAGE_URL.get(id) ?? withId(API_ROUTES.IMAGES.FILE, id);
  return <img src={src} width={width} height={height} alt={alt} loading="lazy" className={className} />;
}
