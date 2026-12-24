import { Readable } from "node:stream";
import type { Request } from "express";
import { ErrorKey } from "@shared/constants/errorKeys.const";
import { AppError } from "../errors/AppError";
import { HTTP_STATUS } from "../errors/httpStatus.const";

const MULTIPART_TYPE = "multipart/form-data";

interface MultipartOptions {
  /** Cijela forma, s fajlovima; čita se u memoriju, pa granica mora biti mala. */
  maxBytes: number;
  /** Greška za preveliku formu; poruku bira modul, jer zna šta osoba šalje. */
  tooLarge: () => AppError;
}

const malformed = () => new AppError("Malformed form data", HTTP_STATUS.BAD_REQUEST, ErrorKey.COMMON.BAD_REQUEST);

/** Formu s fajlovima čita ugrađeni parser Nodea. Poziva se tek poslije provjera koje ne trebaju tijelo zahtjeva. */
export async function readMultipartForm(req: Request, { maxBytes, tooLarge }: MultipartOptions): Promise<FormData> {
  const contentType = req.get("content-type");
  if (contentType === undefined || !req.is(MULTIPART_TYPE)) throw malformed();
  if (Number(req.get("content-length")) > maxBytes) throw tooLarge();

  // Zaglavlje dužine može izostati ili lagati, pa se broji i ono što stvarno stigne.
  let isTooLarge = false;
  async function* limited(): AsyncGenerator<Buffer> {
    let received = 0;
    for await (const chunk of req as AsyncIterable<Buffer>) {
      received += chunk.length;
      if (received > maxBytes) {
        isTooLarge = true;
        throw tooLarge();
      }
      yield chunk;
    }
  }

  try {
    const body = Readable.toWeb(Readable.from(limited()));
    return await new Response(body, { headers: { "content-type": contentType } }).formData();
  } catch {
    throw isTooLarge ? tooLarge() : malformed();
  }
}
