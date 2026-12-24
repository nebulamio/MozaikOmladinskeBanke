import { ACCESS_CATALOG, type ScreenKey } from "@shared/access/catalog";

const PLACES = ACCESS_CATALOG.flatMap(({ module, screens }) => screens.map((entry) => ({ ...entry, module })));

/** Modul i podmeni u kojem je ekran. */
export const findScreenPlace = (screen: ScreenKey) => PLACES.find((entry) => entry.screen === screen);
