import sharp from "sharp";
import { describeError } from "../../errors/describeError";
import { imageNotSupported } from "./imageErrors";

/** Veća slika od ovoga se na stranici ne vidi bolje, a sporije se učitava; pozivalac smije tražiti drugu granicu. */
const MAX_SIDE_PIXELS = 1920;
const WEBP_QUALITY = 82;
/** U ovoj vrsti se čuva svaka slika. */
export const STORED_IMAGE_TYPE = "image/webp";
/** Mali fajl može opisati ogromnu sliku i potrošiti memoriju servera. */
const MAX_INPUT_PIXELS = 50_000_000;

// Čitaju se samo ove tri vrste, bez obzira šta fajl tvrdi da jeste.
sharp.block({ operation: ["VipsForeignLoad"] });
sharp.unblock({
  operation: ["VipsForeignLoadJpegBuffer", "VipsForeignLoadPngBuffer", "VipsForeignLoadWebpBuffer"],
});

/** Slika se uvijek ponovo kodira: nestaju lokacija i drugi skriveni podaci, i sve što nije slika. */
export async function processImage(
  input: Buffer,
  maxSidePixels: number = MAX_SIDE_PIXELS,
): Promise<{ content: Buffer; width: number; height: number }> {
  try {
    const { data, info } = await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .resize({ width: maxSidePixels, height: maxSidePixels, fit: "inside", withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY })
      .toBuffer({ resolveWithObject: true });
    return { content: data, width: info.width, height: info.height };
  } catch (error) {
    // Uglavnom je fajl neispravan, ali ovdje bi se vidio i kvar obrade.
    console.warn("Image rejected:", describeError(error));
    throw imageNotSupported();
  }
}
