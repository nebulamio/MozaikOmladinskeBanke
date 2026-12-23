import { ICON_POSITION, ICON_SHAPE } from "@shared/constants/pageBlock.const";
import type { PageCard } from "@shared/validation/pageBlock.schema";
import { CONTENT_COLOR } from "./contentColors.const";

export function createCard(icon = "", title = ""): PageCard {
  return {
    icon,
    iconShape: ICON_SHAPE.SQUARE,
    iconColor: CONTENT_COLOR.CARD_ICON,
    iconPosition: ICON_POSITION.TOP_LEFT,
    title,
    subtitle: "",
    description: "",
  };
}
