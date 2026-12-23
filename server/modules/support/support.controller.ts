import type { Request, Response } from "express";
import {
  SUPPORT_ATTACHMENT_MAX_BYTES,
  SUPPORT_ATTACHMENT_MAX_COUNT,
  SUPPORT_FORM_FIELD,
  SUPPORT_MESSAGE_MAX_LENGTH,
} from "@shared/constants/support.const";
import { supportTicketSchema } from "@shared/validation/support.schema";
import { HTTP_STATUS } from "../../errors/httpStatus.const";
import { readMultipartForm } from "../../http/multipartForm";
import { parseInput } from "../../http/parseInput";
import { getRequestContext } from "../../http/requestContext";
import { findSession } from "../../http/route";
import { attachmentTooLarge, formFieldTooLong } from "./supportErrors";
import { consumeTicketLimit, submitTicket, type UploadedAttachment } from "./support.service";

/** Tekst poruke i omotač forme uz slike. */
const FORM_TEXT_MAX_BYTES = 1024 * 1024;
const FORM_MAX_BYTES = SUPPORT_ATTACHMENT_MAX_COUNT * SUPPORT_ATTACHMENT_MAX_BYTES + FORM_TEXT_MAX_BYTES;

/** Iznad najduže poruke, jer shema dužinu mjeri tek na sređenom tekstu, a sređivanje ogromnog teksta bi zaustavilo server. */
const FORM_FIELD_MAX_LENGTH = 4 * SUPPORT_MESSAGE_MAX_LENGTH;

function textField(form: FormData, name: string): string | undefined {
  const value = form.get(name);
  if (typeof value !== "string") return undefined;
  if (value.length > FORM_FIELD_MAX_LENGTH) throw formFieldTooLong();
  return value;
}

function readAttachments(form: FormData): UploadedAttachment[] {
  const files = form.getAll(SUPPORT_FORM_FIELD.ATTACHMENTS).filter((value) => typeof value !== "string");
  return files.map((file) => ({
    name: file.name,
    type: file.type,
    size: file.size,
    read: async () => Buffer.from(await file.arrayBuffer()),
  }));
}

export async function handleSubmitTicket(req: Request, res: Response): Promise<void> {
  const user = (await findSession(req))?.user ?? null;
  // Prije čitanja tijela, da se slike ne primaju od nekoga ko je već prešao granicu.
  await consumeTicketLimit(user, getRequestContext(req));
  const form = await readMultipartForm(req, { maxBytes: FORM_MAX_BYTES, tooLarge: attachmentTooLarge });

  // Popunjeno skriveno polje (bot): isti odgovor kao uspjeh, bez provjere i bez upisa.
  if (textField(form, SUPPORT_FORM_FIELD.HONEYPOT)?.trim()) {
    console.warn("Support ticket dropped: honeypot field filled");
    res.status(HTTP_STATUS.NO_CONTENT).end();
    return;
  }

  const input = parseInput(supportTicketSchema, {
    email: user?.email ?? textField(form, "email"),
    category: textField(form, "category"),
    subject: textField(form, "subject"),
    message: textField(form, "message"),
  });
  await submitTicket(input, readAttachments(form), user);
  res.status(HTTP_STATUS.NO_CONTENT).end();
}
