import { BLOCK_TYPE, VIDEO_SIZE } from "@shared/constants/pageBlock.const";
import { BUILT_IN_IMAGE } from "@shared/constants/image.const";
import type { PageBlock } from "@shared/validation/pageBlock.schema";
import { BLOCK_DEFAULTS } from "../content/blockDefaults.const";

/** Zajednička fotografija iz starog sistema. */
export function createLandingPhoto(alt: string): PageBlock {
  return {
    ...BLOCK_DEFAULTS,
    id: "why-photo",
    type: BLOCK_TYPE.IMAGE,
    data: { image: BUILT_IN_IMAGE.LANDING_GROUP, alt, caption: "" },
  };
}

function createVideo(id: string, url: string): PageBlock {
  return {
    ...BLOCK_DEFAULTS,
    id,
    type: BLOCK_TYPE.YOUTUBE,
    data: { url, title: "", isAutoplay: true, size: VIDEO_SIZE.LARGE },
  };
}

/** Videi iz starog sistema; isti su za sve jezike. */
export const LANDING_VIDEO = {
  HOW: createVideo("how-video", "https://youtube.com/shorts/DhI3-_Lkn5o"),
  WHAT: createVideo("what-video", "https://youtube.com/shorts/l2RcSCpOknQ"),
} as const;
