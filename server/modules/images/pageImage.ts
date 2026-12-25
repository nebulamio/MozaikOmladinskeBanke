import type { PageImage } from "@shared/validation/pageBlock.schema";

/** Slika iz tri kolone reda; baza (CHECK) garantuje da su popunjene ili sve tri ili nijedna. */
export function toPageImage(row: { imageId: string | null; imageWidth: number | null; imageHeight: number | null }): PageImage | null {
  const { imageId, imageWidth, imageHeight } = row;
  return imageId === null || imageWidth === null || imageHeight === null
    ? null
    : { id: imageId, width: imageWidth, height: imageHeight };
}
