import { API_ROUTES, withId } from "@shared/constants/apiRoutes.const";
import type { PageImage } from "@shared/validation/pageBlock.schema";

interface PageImageViewProps {
  image: PageImage;
  /** Prazno = ukras. */
  alt: string;
  className?: string;
}

export function PageImageView({ image: { id, width, height }, alt, className }: PageImageViewProps) {
  return (
    <img src={withId(API_ROUTES.IMAGES.FILE, id)} width={width} height={height} alt={alt} loading="lazy" className={className} />
  );
}
