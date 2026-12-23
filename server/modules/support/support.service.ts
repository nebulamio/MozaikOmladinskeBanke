import { randomUUID } from "node:crypto";
import type { CurrentUser } from "@shared/api/authContract";
import { RATE_LIMIT_RULE } from "@shared/constants/rateLimit.const";
import {
  SUPPORT_ATTACHMENT_MAX_BYTES,
  SUPPORT_ATTACHMENT_MAX_COUNT,
  SUPPORT_ATTACHMENT_NAME_MAX_LENGTH,
  SUPPORT_ATTACHMENT_TYPES,
} from "@shared/constants/support.const";
import type { SupportTicketInput } from "@shared/validation/support.schema";
import { cleanText } from "@shared/validation/text";
import { db } from "../../db/client";
import { describeError } from "../../errors/describeError";
import type { RequestContext } from "../../lib/requestContext";
import { ipSubject } from "../../rate-limit/clientSubject";
import { consumeOrThrow } from "../../rate-limit/rateLimit.service";
import { deleteStoredFile, saveFile } from "../../storage/fileStorage";
import { imageNotSupported } from "../images/imageErrors";
import { processImage } from "../images/imageProcessing";
import { attachmentTooLarge, tooManyAttachments } from "./supportErrors";
import { insertAttachments, insertTicket } from "./support.repository";

/** Snimak ekrana mora ostati čitljiv, pa je granica veća nego za slike na stranicama (kao u starom sistemu). */
const ATTACHMENT_MAX_SIDE_PIXELS = 2560;
/** Slika se čuva ponovo kodirana, pa naziv dobija nastavak te vrste. */
const STORED_EXTENSION = ".webp";
const DEFAULT_FILE_NAME = "image";
/** Ključ s prefiksom ne može biti id javne slike, pa ruta za slike nikad ne vrati sliku iz poruke. */
const STORAGE_KEY_PREFIX = "support-";

/** Slika kako je stigla iz forme; sadržaj se čita tek kad broj, vrsta i veličina prođu provjeru. */
export interface UploadedAttachment {
  name: string;
  type: string;
  size: number;
  read: () => Promise<Buffer>;
}

interface PreparedAttachment {
  id: string;
  fileName: string;
  content: Buffer;
}

/** Svako slanje se broji, i ono koje ne prođe provjeru: prijavljenoj osobi po računu, posjetiocu po IP adresi. */
export async function consumeTicketLimit(user: CurrentUser | null, context: RequestContext): Promise<void> {
  await consumeOrThrow([
    user
      ? { rule: RATE_LIMIT_RULE.SUPPORT_TICKET_PER_USER, subject: String(user.id) }
      : { rule: RATE_LIMIT_RULE.SUPPORT_TICKET_PER_IP, subject: ipSubject(context.ip) },
  ]);
}

function toFileName(original: string): string {
  const baseName = cleanText(original.replace(/\.[^.]*$/, ""));
  const maxLength = SUPPORT_ATTACHMENT_NAME_MAX_LENGTH - STORED_EXTENSION.length;
  return `${baseName.slice(0, maxLength).trimEnd() || DEFAULT_FILE_NAME}${STORED_EXTENSION}`;
}

/** Ista pravila kao na formi; sliku na kraju provjeri i sama obrada, jer vrstu iz zahtjeva daje pošiljalac. */
async function prepareAttachments(files: readonly UploadedAttachment[]): Promise<PreparedAttachment[]> {
  if (files.length > SUPPORT_ATTACHMENT_MAX_COUNT) throw tooManyAttachments();
  for (const file of files) {
    if (!SUPPORT_ATTACHMENT_TYPES.some((type) => type === file.type)) throw imageNotSupported();
    if (file.size > SUPPORT_ATTACHMENT_MAX_BYTES) throw attachmentTooLarge();
  }

  const prepared: PreparedAttachment[] = [];
  // Jedna po jedna: obrada slike troši memoriju.
  for (const file of files) {
    const { content } = await processImage(await file.read(), ATTACHMENT_MAX_SIDE_PIXELS);
    prepared.push({ id: randomUUID(), fileName: toFileName(file.name), content });
  }
  return prepared;
}

const storageKey = (attachmentId: string) => `${STORAGE_KEY_PREFIX}${attachmentId}`;

async function removeFiles(attachmentIds: readonly string[]): Promise<void> {
  for (const id of attachmentIds) {
    await deleteStoredFile(storageKey(id)).catch((error: unknown) =>
      console.error("Support attachment cleanup failed:", describeError(error)),
    );
  }
}

/** `input.email` je za prijavljenu osobu već email računa (controller), a za posjetioca onaj iz forme. */
export async function submitTicket(
  input: SupportTicketInput,
  files: readonly UploadedAttachment[],
  user: CurrentUser | null,
): Promise<void> {
  const attachments = await prepareAttachments(files);
  const savedIds: string[] = [];
  try {
    // Fajlovi prvo: red u bazi nikad ne pokazuje na fajl kojeg nema.
    for (const { id, content } of attachments) {
      // Na listu prije upisa: i fajl čiji upis pukne na pola se briše.
      savedIds.push(id);
      await saveFile(storageKey(id), content);
    }
    await db.transaction(async (tx) => {
      const ticketId = await insertTicket(tx, {
        userId: user?.id ?? null,
        email: input.email,
        category: input.category,
        subject: input.subject,
        message: input.message,
      });
      await insertAttachments(
        tx,
        ticketId,
        attachments.map(({ id, fileName }, position) => ({ id, fileName, position })),
      );
    });
  } catch (error) {
    await removeFiles(savedIds);
    throw error;
  }
}
