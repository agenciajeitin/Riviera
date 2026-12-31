/* ============================================================
   PAINEL: VALOR DE CADA CAMPO
   Limpeza e conferência do que foi digitado. A tela usa para avisar na hora
   e o servidor confere de novo antes de publicar.
   ============================================================ */

import { DEFAULT_SITE_CONTENT, SiteLink, SitePhoto, readPath } from "@/data/landing/siteContent";
import { EditableField, FieldValue } from "@/data/painel/editableFields";

/** Nome das fotos enviadas pelo painel: conteúdo resumido em sha256 e a extensão */
export const MEDIA_FILE = /^[0-9a-f]{32}\.(?:webp|jpg|png)$/;
export const MEDIA_ROUTE = "/midia/";
export const PHOTO_ALT_MAX = 140;
const ADDRESS_MAX = 500;

export type FieldResult = { value: FieldValue; error?: undefined } | { error: string };

export function defaultValue(field: EditableField): FieldValue {
  return readPath(DEFAULT_SITE_CONTENT, field.path) as FieldValue;
}

export const isSameValue = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Limite de caracteres de cada linha */
export function maxOfLine(field: EditableField, index: number): number | undefined {
  return field.lineMax?.[index] ?? field.max;
}

/** Quantas linhas do campo não podem ficar vazias */
export function requiredLines(field: EditableField): number {
  return field.requiredLines ?? 1;
}

/* ---------- Texto ---------- */

function cleanText(raw: string, field?: EditableField): string {
  const text = raw
    .normalize("NFC")
    .replace(/[\p{Cc}\s]+/gu, " ")
    .trim();
  return field?.look === "display" ? toDisplayType(text) : text;
}

/** A fonte dos títulos só tem aspas curvas, e não tem reticências nem travessão */
function toDisplayType(text: string): string {
  return text
    .replace(/(^|[\s(])"/g, "$1“")
    .replace(/"/g, "”")
    .replace(/(^|[\s(])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/…/g, "...")
    .replace(/[–—]/g, "-");
}

/** Sinais que a fonte dos títulos não desenha: aparecem no site em outra letra */
export function missingFromDisplayFont(text: string): string[] {
  return [...new Set(toDisplayType(text).match(/[^\p{Script=Latin}\p{M}\d\s’‘“”!?.,()/-]/gu) ?? [])];
}

function checkText(raw: unknown, field: EditableField): FieldResult {
  if (typeof raw !== "string") return { error: "Texto inválido." };
  const text = cleanText(raw, field);
  if (!text) return { error: "Preencha este campo." };
  if (field.max && text.length > field.max) {
    return { error: `Use até ${field.max} caracteres. Agora são ${text.length}.` };
  }
  return { value: text };
}

function checkLines(raw: unknown, field: EditableField): FieldResult {
  const expected = (defaultValue(field) as string[]).length;
  if (!Array.isArray(raw) || raw.length !== expected || raw.some((line) => typeof line !== "string")) {
    return { error: "Texto inválido." };
  }
  const lines = raw.map((line: string) => cleanText(line, field));

  const empty = lines.findIndex((line, index) => !line && index < requiredLines(field));
  if (empty !== -1) return { error: `Preencha ${lineName(field, empty)}.` };

  const long = lines.findIndex((line, index) => line.length > (maxOfLine(field, index) ?? Infinity));
  if (long !== -1) {
    const max = maxOfLine(field, long);
    return { error: `Use até ${max} caracteres n${lineName(field, long)}. Agora são ${lines[long].length}.` };
  }
  return { value: lines };
}

const lineName = (field: EditableField, index: number) =>
  field.kind === "paragraphs" ? `o parágrafo ${index + 1}` : `a linha ${index + 1}`;

/* ---------- Links e nota ---------- */

/** Aceita o endereço completo, sem o https:// ou só o @usuario do Instagram */
function webAddress(raw: string): string | null {
  const text = raw.trim();
  const handle = /^@([a-z0-9._]{1,30})$/i.exec(text)?.[1];
  const address = handle
    ? `https://www.instagram.com/${handle}/`
    : /^[a-z][a-z0-9+.-]*:/i.test(text)
      ? text
      : `https://${text}`;
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return null;
  }
  const isWeb = ["https:", "http:"].includes(url.protocol) && url.hostname.includes(".");
  return isWeb && url.href.length <= ADDRESS_MAX ? url.href : null;
}

/** Nos botões da página de links também valem telefone, e-mail e páginas do próprio site */
function buttonAddress(raw: string): string | null {
  const text = raw.trim();
  if (text.length > ADDRESS_MAX) return null;
  // Duas barras no começo levariam para outro site
  if (/^\/(?![/\\])\S*$/.test(text)) return text;
  const mail = /^(?:mailto:)?([^\s@:/?#]+@[^\s@:/?#]+\.[^\s@:/?#]+)$/i.exec(text)?.[1];
  if (mail) return `mailto:${mail}`;
  const phone = /^(?:tel:)?(\+?[\d\s().-]+)$/i.exec(text)?.[1].replace(/[^\d+]/g, "");
  if (phone && phone.length >= 8 && phone.length <= 16) return `tel:${phone}`;
  return webAddress(text);
}

function checkLink(raw: unknown): FieldResult {
  const address = typeof raw === "string" ? webAddress(raw) : null;
  return address
    ? { value: address }
    : { error: "Cole o endereço completo, como https://www.instagram.com/nome, ou só o @nome." };
}

export interface LinkProblem {
  index: number;
  part: keyof SiteLink;
  error: string;
}

/** O primeiro link da lista que ainda não pode ser publicado */
export function linkProblem(links: SiteLink[], field: EditableField): LinkProblem | null {
  for (const [index, link] of links.entries()) {
    const label = cleanText(link.label);
    const problem = (part: keyof SiteLink, error: string) => ({ index, part, error });
    if (!label) return problem("label", `Escreva o texto do link ${index + 1}.`);
    if (field.max && label.length > field.max) {
      const size = `Use até ${field.max} caracteres. Agora são ${label.length}.`;
      return problem("label", `O texto do link ${index + 1} ficou comprido. ${size}`);
    }
    if (!link.url.trim()) return problem("url", `Cole o endereço do link ${index + 1}.`);
    if (!buttonAddress(link.url)) {
      return problem(
        "url",
        `Confira o endereço do link ${index + 1}. Ele precisa ser como https://www.site.com.`,
      );
    }
  }
  return null;
}

const isLink = (item: Partial<SiteLink> | null) =>
  typeof item?.label === "string" && typeof item.url === "string";

function checkLinks(raw: unknown, field: EditableField): FieldResult {
  if (!Array.isArray(raw) || raw.length === 0 || !raw.every(isLink)) {
    return { error: "Deixe pelo menos um link na lista." };
  }
  if (field.maxItems && raw.length > field.maxItems) {
    return { error: `Use até ${field.maxItems} links.` };
  }
  const problem = linkProblem(raw, field);
  if (problem) return { error: problem.error };
  const links = (raw as SiteLink[]).map(({ label, url }) => ({
    label: cleanText(label),
    url: buttonAddress(url) as string,
  }));
  return { value: links };
}

function checkRating(raw: unknown): FieldResult {
  const text = typeof raw === "string" ? raw.trim().replace(",", ".") : "";
  const rating = /^\d(\.\d)?$/.test(text) ? Number(text) : 0;
  if (rating < 1 || rating > 5) return { error: "Use uma nota de 1.0 a 5.0." };
  return { value: rating.toFixed(1) };
}

/* ---------- Fotos ---------- */

/** Só entram fotos que já fazem parte do site ou que foram enviadas pelo painel */
function checkPhoto(raw: unknown, originals: SitePhoto[]): SitePhoto | null {
  if (raw === null || typeof raw !== "object") return null;
  const { src, alt } = raw as Partial<SitePhoto>;
  if (typeof src !== "string" || typeof alt !== "string") return null;
  const isUpload = src.startsWith(MEDIA_ROUTE) && MEDIA_FILE.test(src.slice(MEDIA_ROUTE.length));
  if (!isUpload && !originals.some((photo) => photo.src === src)) return null;
  return { src, alt: cleanText(alt).slice(0, PHOTO_ALT_MAX) };
}

/* ---------- Entrada única ---------- */

/** Valor limpo e pronto para publicar, ou o motivo de não servir */
export function checkValue(field: EditableField, raw: unknown): FieldResult {
  switch (field.kind) {
    case "text":
    case "paragraph":
      return checkText(raw, field);
    case "lines":
    case "paragraphs":
      return checkLines(raw, field);
    case "link":
      return checkLink(raw);
    case "links":
      return checkLinks(raw, field);
    case "rating":
      return checkRating(raw);
    case "photo": {
      const photo = checkPhoto(raw, [defaultValue(field) as SitePhoto]);
      return photo ? { value: photo } : { error: "Foto inválida. Envie de novo." };
    }
    case "photos": {
      const originals = defaultValue(field) as SitePhoto[];
      if (!Array.isArray(raw) || raw.length !== originals.length) return { error: "Fotos inválidas." };
      const photos = raw.map((photo) => checkPhoto(photo, originals));
      const invalid = photos.indexOf(null);
      return invalid === -1
        ? { value: photos as SitePhoto[] }
        : { error: `Foto ${invalid + 1} inválida. Envie de novo.` };
    }
  }
}

/* ---------- Guardar e ler ---------- */

/**
 * O que vai para o arquivo. Na galeria, só as fotos trocadas: as outras (null)
 * continuam acompanhando o código do site.
 */
export function toStored(field: EditableField, value: FieldValue): unknown {
  if (field.kind !== "photos") return value;
  const originals = defaultValue(field) as SitePhoto[];
  return (value as SitePhoto[]).map((photo, index) =>
    isSameValue(photo, originals[index]) ? null : photo,
  );
}

/** Valor guardado que ainda serve para o campo, ou undefined para o site usar o padrão */
export function fromStored(field: EditableField, stored: unknown): FieldValue | undefined {
  const raw =
    field.kind === "photos" && Array.isArray(stored)
      ? (defaultValue(field) as SitePhoto[]).map((original, index) => stored[index] ?? original)
      : stored;
  const result = checkValue(field, raw);
  return result.error === undefined ? result.value : undefined;
}
