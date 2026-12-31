/* ============================================================
   PAINEL: ONDE OS DADOS FICAM
   Contas, sessões, alterações do site e fotos enviadas, em arquivos.
   Em desenvolvimento a pasta é .dados (fora do git). Em produção, defina
   PAINEL_DADOS_DIR com uma pasta que continue existindo entre um deploy e outro.

   Este é o único arquivo que sabe onde os dados moram: para usar um banco,
   basta reescrever readDoc, updateDoc, saveMedia, readMedia e isStoreReady.

   Se o administrador perder a própria senha e não houver outro para redefinir,
   apague accounts.json: o painel volta a pedir a criação do administrador e as
   alterações do site continuam guardadas em content.json.
   ============================================================ */

import "server-only";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { SiteOverrides } from "@/data/landing/siteContent";

export type AccountRole = "admin" | "client";

export interface StoredAccount {
  id: string;
  username: string;
  name: string;
  role: AccountRole;
  passwordHash: string;
  /** Senha provisória: a pessoa precisa criar a própria antes de usar o painel */
  mustChangePassword: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface StoredSession {
  accountId: string;
  expiresAt: number;
}

export interface ContentLogEntry {
  at: string;
  by: string;
  paths: string[];
}

export interface StoredContent {
  /** Só o que foi alterado no painel */
  values: SiteOverrides;
  /** Campos que a cliente pode alterar */
  released: string[];
  log: ContentLogEntry[];
}

interface Docs {
  accounts: StoredAccount[];
  /** Chave: sha256 do token que fica no cookie */
  sessions: Record<string, StoredSession>;
  /** Horário das últimas tentativas de entrada, por chave */
  attempts: Record<string, number[]>;
  content: StoredContent;
}

const EMPTY_DOCS: { [Name in keyof Docs]: () => Docs[Name] } = {
  accounts: () => [],
  sessions: () => ({}),
  attempts: () => ({}),
  content: () => ({ values: {}, released: [], log: [] }),
};

function dataDir(): string {
  return process.env.PAINEL_DADOS_DIR?.trim() || path.join(process.cwd(), ".dados");
}

/**
 * Em produção, sem PAINEL_DADOS_DIR e sem a pasta .dados, não há onde guardar nada:
 * o site segue com o conteúdo padrão e o painel avisa o que falta configurar.
 */
export async function isStoreReady(): Promise<boolean> {
  if (process.env.NODE_ENV !== "production" || process.env.PAINEL_DADOS_DIR?.trim()) return true;
  return fs.stat(dataDir()).then(
    (stat) => stat.isDirectory(),
    () => false,
  );
}

const errorCode = (error: unknown): string | undefined => (error as NodeJS.ErrnoException)?.code;

/** No Windows, antivírus e OneDrive seguram o arquivo por instantes: espera e tenta de novo */
async function withRetry<T>(run: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await run();
    } catch (error) {
      const busy = ["EBUSY", "EPERM", "EACCES"].includes(errorCode(error) ?? "");
      if (!busy || attempt === 8) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 25));
    }
  }
}

/** Grava em um arquivo à parte e troca de uma vez: ninguém lê um arquivo pela metade */
async function writeAtomic(target: string, data: string | Uint8Array): Promise<void> {
  await fs.mkdir(path.dirname(target), { recursive: true });
  const draft = `${target}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(draft, data);
    await withRetry(() => fs.rename(draft, target));
  } catch (error) {
    await fs.rm(draft, { force: true }).catch(() => {});
    throw error;
  }
}

/**
 * Só arquivo inexistente conta como vazio. Um arquivo ilegível interrompe a leitura:
 * tratar como vazio liberaria a criação de outro administrador.
 */
export async function readDoc<Name extends keyof Docs>(name: Name): Promise<Docs[Name]> {
  try {
    const text = await withRetry(() => fs.readFile(path.join(dataDir(), `${name}.json`), "utf8"));
    return JSON.parse(text) as Docs[Name];
  } catch (error) {
    if (errorCode(error) === "ENOENT") return EMPTY_DOCS[name]();
    throw error;
  }
}

// No objeto global porque o Next carrega este módulo mais de uma vez no mesmo processo
const globalStore = globalThis as { __rivieraPainelTurns?: Map<string, Promise<unknown>> };
const turns = (globalStore.__rivieraPainelTurns ??= new Map());

/** Lê, altera e grava, uma alteração por vez em cada documento */
export async function updateDoc<Name extends keyof Docs, Result>(
  name: Name,
  change: (doc: Docs[Name]) => Result | Promise<Result>,
): Promise<Result> {
  const run = async () => {
    const doc = await readDoc(name);
    const result = await change(doc);
    await writeAtomic(path.join(dataDir(), `${name}.json`), JSON.stringify(doc, null, 2));
    return result;
  };
  const turn = (turns.get(name) ?? Promise.resolve()).then(run, run);
  turns.set(name, turn);
  return turn;
}

const mediaPath = (fileName: string) => path.join(dataDir(), "midia", fileName);

export async function saveMedia(fileName: string, bytes: Uint8Array): Promise<void> {
  await writeAtomic(mediaPath(fileName), bytes);
}

/** Quem chama garante que fileName segue MEDIA_FILE (sem barras nem "..") */
export async function readMedia(fileName: string): Promise<Uint8Array<ArrayBuffer> | null> {
  try {
    return new Uint8Array(await withRetry(() => fs.readFile(mediaPath(fileName))));
  } catch (error) {
    if (errorCode(error) === "ENOENT") return null;
    throw error;
  }
}

export async function hasMedia(fileName: string): Promise<boolean> {
  return fs.access(mediaPath(fileName)).then(
    () => true,
    () => false,
  );
}
