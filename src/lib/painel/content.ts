import "server-only";
import { SiteOverrides, SitePhoto } from "@/data/landing/siteContent";
import {
  EDITABLE_FIELDS,
  EDITABLE_SECTIONS,
  EditableField,
  EditableSection,
  FieldValue,
} from "@/data/painel/editableFields";
import {
  MEDIA_ROUTE,
  checkValue,
  defaultValue,
  fromStored,
  isSameValue,
  toStored,
} from "./fieldValues";
import {
  ContentLogEntry,
  StoredAccount,
  StoredContent,
  hasMedia,
  isStoreReady,
  readDoc,
  updateDoc,
} from "./store";

const LOG_SIZE = 60;

/** Quem edita: o administrador mexe em tudo, a cliente só no que foi liberado */
export function canEdit(account: StoredAccount, field: EditableField, content: StoredContent) {
  return account.role === "admin" || content.released.includes(field.path);
}

export const getContent = () => readDoc("content");

/* ---------- Para o site ---------- */

/**
 * Alterações publicadas, conferidas com a lista de campos atual.
 * Se o arquivo não puder ser lido, o erro sobe de propósito: o Next mantém
 * no ar a última versão da página em vez de voltar tudo para o padrão.
 */
export async function getSiteOverrides(): Promise<SiteOverrides> {
  if (!(await isStoreReady())) return {};
  const { values } = await getContent();
  const overrides: SiteOverrides = {};
  for (const [path, stored] of Object.entries(values)) {
    const field = EDITABLE_FIELDS.get(path);
    const value = field && fromStored(field, stored);
    if (value !== undefined) overrides[path] = value;
  }
  return overrides;
}

/* ---------- Para o painel ---------- */

function currentValue(field: EditableField, content: StoredContent): FieldValue {
  return fromStored(field, content.values[field.path]) ?? defaultValue(field);
}

export interface EditorField extends EditableField {
  value: FieldValue;
  original: FieldValue;
  released: boolean;
}

export interface EditorSection extends Omit<EditableSection, "groups"> {
  groups: { title?: string; help?: string; fields: EditorField[] }[];
  lastChange: Omit<ContentLogEntry, "paths"> | null;
}

/** Nome atual do card ou da pessoa. As etiquetas em caixa alta viram um título normal */
function groupTitle(titlePath: string, content: StoredContent): string {
  const title = currentValue(EDITABLE_FIELDS.get(titlePath)!, content) as string;
  return title === title.toUpperCase() ? title.charAt(0) + title.slice(1).toLowerCase() : title;
}

/** Seções com os valores atuais. A cliente recebe só os itens liberados para ela */
export function editorSections(account: StoredAccount, content: StoredContent): EditorSection[] {
  return EDITABLE_SECTIONS.flatMap((section) => editorSection(section, account, content) ?? []);
}

function editorSection(
  section: EditableSection,
  account: StoredAccount,
  content: StoredContent,
): EditorSection | null {
  const groups = section.groups
    .map((group) => ({
      title: group.titlePath && groupTitle(group.titlePath, content),
      help: group.help,
      fields: group.fields
        .filter((field) => canEdit(account, field, content))
        .map((field) => ({
          ...field,
          value: currentValue(field, content),
          original: defaultValue(field),
          released: content.released.includes(field.path),
        })),
    }))
    .filter((group) => group.fields.length > 0);
  if (groups.length === 0) return null;

  const paths = new Set(groups.flatMap((group) => group.fields.map((field) => field.path)));
  const entry = content.log.findLast((item) => item.paths.some((path) => paths.has(path)));
  const { id, title, description, anchor } = section;
  return {
    id,
    title,
    description,
    anchor,
    groups,
    lastChange: entry ? { at: entry.at, by: entry.by } : null,
  };
}

/* ---------- Publicar e liberar ---------- */

async function hasMissingPhoto(value: FieldValue): Promise<boolean> {
  const photos = (Array.isArray(value) ? value : [value]).filter(
    (item): item is SitePhoto => typeof item === "object" && "src" in item,
  );
  const uploads = photos.filter((photo) => photo.src.startsWith(MEDIA_ROUTE));
  const found = await Promise.all(
    uploads.map((photo) => hasMedia(photo.src.slice(MEDIA_ROUTE.length))),
  );
  return found.includes(false);
}

/** Publica tudo ou nada: havendo um campo com problema, devolve os avisos e não grava */
export async function publishChanges(
  account: StoredAccount,
  changes: [path: string, value: unknown][],
): Promise<Record<string, string>> {
  return updateDoc("content", async (content) => {
    const errors: [path: string, error: string][] = [];
    const accepted: [EditableField, FieldValue][] = [];

    for (const [path, raw] of changes) {
      const field = EDITABLE_FIELDS.get(path);
      if (!field || !canEdit(account, field, content)) {
        errors.push([path, "Este item não está liberado para a sua conta."]);
        continue;
      }
      const result = checkValue(field, raw);
      if (result.error !== undefined) errors.push([path, result.error]);
      else if (await hasMissingPhoto(result.value)) {
        errors.push([path, "A foto não chegou. Envie de novo."]);
      } else accepted.push([field, result.value]);
    }
    if (errors.length > 0) return Object.fromEntries(errors);

    for (const [field, value] of accepted) {
      // Voltar ao original é apagar a alteração
      if (isSameValue(value, defaultValue(field))) delete content.values[field.path];
      else content.values[field.path] = toStored(field, value);
    }
    content.log.push({
      at: new Date().toISOString(),
      by: account.name,
      paths: accepted.map(([field]) => field.path),
    });
    content.log = content.log.slice(-LOG_SIZE);
    return {};
  });
}

export async function setReleased(paths: string[], released: boolean): Promise<void> {
  const known = paths.filter((path) => EDITABLE_FIELDS.has(path));
  await updateDoc("content", (content) => {
    const next = new Set(content.released);
    for (const path of known) {
      if (released) next.add(path);
      else next.delete(path);
    }
    content.released = [...next];
  });
}
