import { BUILT_IN_IMAGE } from "@shared/constants/image.const";
import landingGroup from "../../../assets/landing/omladinske-banke.webp";

/** Adresa fajla po id-ju slike; sve ostale slike daje server. */
export const BUILT_IN_IMAGE_URL: ReadonlyMap<string, string> = new Map([[BUILT_IN_IMAGE.LANDING_GROUP.id, landingGroup]]);
