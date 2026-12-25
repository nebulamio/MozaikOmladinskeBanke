import type { FieldErrors } from "@shared/api/apiContract";
import { ErrorKey, isErrorKey } from "@shared/constants/errorKeys.const";
import { CSRF_HEADER } from "@shared/constants/session.const";
import { ApiError, NetworkError } from "./apiError";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseFields(value: unknown): FieldErrors {
  const fields: FieldErrors = {};
  if (!isRecord(value)) return fields;
  for (const [field, key] of Object.entries(value)) {
    if (typeof key === "string" && isErrorKey(key)) fields[field] = key;
  }
  return fields;
}

/** Odgovor koji nije naš oblik greške (npr. HTML s proxyja) prikazuje se kao opšta greška. */
async function toApiError(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  if (isRecord(body) && typeof body.errorKey === "string" && isErrorKey(body.errorKey)) {
    return new ApiError(body.errorKey, parseFields(body.fields), String(body.error));
  }
  return new ApiError(ErrorKey.COMMON.INTERNAL_SERVER_ERROR, {}, `Unexpected response, status ${response.status}`);
}

async function send(url: string, init: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    throw new NetworkError(error);
  }
  if (!response.ok) throw await toApiError(response);
  return response;
}

/** Fajl s podacima osobe se ne otvara kao link, jer bi greška servera zamijenila stranicu; ovako ostaje poruka na ekranu. */
export async function apiDownload(
  url: string,
  fileName: string,
  query: Record<string, string | number | undefined> = {},
): Promise<void> {
  const response = await send(withQuery(url, query), {});
  const fileUrl = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = fileUrl;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(fileUrl);
}

/** Izostavljeni filteri se ne šalju. */
function withQuery(url: string, query: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) if (value !== undefined) params.set(name, String(value));
  return params.size === 0 ? url : `${url}?${params}`;
}

function sendChange(method: "POST" | "PUT" | "DELETE", url: string, body?: unknown): Promise<Response> {
  return send(url, {
    method,
    headers: { "Content-Type": "application/json", [CSRF_HEADER.name]: CSRF_HEADER.value },
    body: JSON.stringify(body),
  });
}

/** Tip odgovora je ugovor iz `shared/api`; server ga tipizira istim interfejsom. */
export async function apiGet<TResponse>(
  url: string,
  query: Record<string, string | number | undefined> = {},
): Promise<TResponse> {
  const response = await send(withQuery(url, query), {});
  return (await response.json()) as TResponse;
}

export async function apiPost<TResponse>(url: string, body: unknown): Promise<TResponse> {
  const response = await sendChange("POST", url, body);
  return (await response.json()) as TResponse;
}

/** Šalje sam fajl, bez omotača forme; vrstu fajla nosi `Content-Type`. */
export async function apiUpload<TResponse>(url: string, file: File): Promise<TResponse> {
  const response = await send(url, {
    method: "POST",
    headers: { "Content-Type": file.type, [CSRF_HEADER.name]: CSRF_HEADER.value },
    body: file,
  });
  return (await response.json()) as TResponse;
}

/** Forma s fajlovima (204); vrstu sadržaja i granicu dijelova upisuje browser. */
export async function apiPostForm(url: string, form: FormData): Promise<void> {
  await send(url, { method: "POST", headers: { [CSRF_HEADER.name]: CSRF_HEADER.value }, body: form });
}

/** Radnja bez sadržaja u odgovoru (204). */
export async function apiPostAction(url: string, body: unknown = {}): Promise<void> {
  await sendChange("POST", url, body);
}

/** Upis cijelog novog stanja (204). */
export async function apiPut(url: string, body: unknown): Promise<void> {
  await sendChange("PUT", url, body);
}

/** Upis novog stanja kad server vraća podatak, npr. novu verziju. */
export async function apiPutWithResult<TResponse>(url: string, body: unknown): Promise<TResponse> {
  const response = await sendChange("PUT", url, body);
  return (await response.json()) as TResponse;
}

export async function apiDelete(url: string): Promise<void> {
  await sendChange("DELETE", url);
}
