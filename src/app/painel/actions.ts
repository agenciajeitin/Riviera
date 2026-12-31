"use server";

/* ============================================================
   PAINEL: AÇÕES
   Cada ação é um endereço aberto na internet, como uma API.
   Por isso todas conferem aqui dentro quem está pedindo e o que pode fazer,
   sem confiar no que a tela mostra ou esconde.
   ============================================================ */

import { createHash, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { EDITABLE_FIELDS } from "@/data/painel/editableFields";
import {
  countAttempt,
  endSession,
  endSessionsOf,
  forgetAttempts,
  getCurrentAccount,
  isSetupKeyRight,
  requireAccount,
  requireAdmin,
  startSession,
} from "@/lib/painel/auth";
import { canEdit, getContent, publishChanges, setReleased } from "@/lib/painel/content";
import { MEDIA_ROUTE } from "@/lib/painel/fieldValues";
import { hashPassword, verifyAgainstDecoy, verifyPassword } from "@/lib/painel/password";
import {
  PASSWORD_MAX,
  cleanUsername,
  passwordProblem,
  usernameProblem,
} from "@/lib/painel/passwordRules";
import { AccountRole, isStoreReady, readDoc, saveMedia, updateDoc } from "@/lib/painel/store";

export interface FormState {
  error?: string;
  done?: boolean;
  /** Volta para o formulário não perder o que foi digitado */
  name?: string;
  username?: string;
}

const PASSWORDS_DIFFER = "As duas senhas precisam ser iguais.";
const PHOTO_MAX_BYTES = 3 * 1024 * 1024;

const text = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
};

const cleanName = (name: string) => name.replace(/\s+/g, " ").trim().slice(0, 60);

/** Grava a senha nova e encerra os acessos abertos com a antiga */
async function savePassword(accountId: string, password: string, mustChangePassword: boolean) {
  const passwordHash = await hashPassword(password);
  const saved = await updateDoc("accounts", (accounts) => {
    const account = accounts.find(({ id }) => id === accountId);
    if (account) Object.assign(account, { passwordHash, mustChangePassword });
    return Boolean(account);
  });
  await endSessionsOf(accountId);
  return saved;
}

/* ---------- Entrar e sair ---------- */

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  if (!(await isStoreReady())) redirect("/painel/entrar");
  const username = cleanUsername(text(form, "username")).slice(0, 64);
  const password = text(form, "password");
  if (!username || !password) return { error: "Preencha o usuário e a senha.", username };

  const wait = await countAttempt(username);
  if (wait) return { error: wait, username };

  const account = (await readDoc("accounts")).find((item) => item.username === username);
  const matches =
    account && password.length <= PASSWORD_MAX
      ? await verifyPassword(password, account.passwordHash)
      : await verifyAgainstDecoy(password.slice(0, PASSWORD_MAX));
  if (!account || !matches) return { error: "Usuário ou senha não conferem.", username };

  await forgetAttempts(username);
  await updateDoc("accounts", (accounts) => {
    const current = accounts.find(({ id }) => id === account.id);
    if (current) current.lastLoginAt = new Date().toISOString();
  });
  await startSession(account.id);
  redirect("/painel");
}

export async function signOut(): Promise<void> {
  await endSession();
  redirect("/painel/entrar");
}

/* ---------- Primeiro administrador ---------- */

export async function createFirstAdmin(_: FormState, form: FormData): Promise<FormState> {
  if (!(await isStoreReady())) redirect("/painel/entrar");
  const name = cleanName(text(form, "name"));
  const username = cleanUsername(text(form, "username"));
  const password = text(form, "password");
  const typed = { name, username };

  const wait = await countAttempt("(primeiro administrador)");
  if (wait) return { error: wait, ...typed };
  if (!isSetupKeyRight(text(form, "key"))) {
    return { error: "A chave de instalação não confere.", ...typed };
  }
  if (!name) return { error: "Preencha o seu nome.", ...typed };
  const problem = usernameProblem(username) ?? passwordProblem(password, username);
  if (problem) return { error: problem, ...typed };
  if (password !== text(form, "confirm")) return { error: PASSWORDS_DIFFER, ...typed };

  const passwordHash = await hashPassword(password);
  const id = randomUUID();
  const now = new Date().toISOString();
  const created = await updateDoc("accounts", (accounts) => {
    if (accounts.some((account) => account.role === "admin")) return false;
    accounts.push({
      id,
      username,
      name,
      role: "admin",
      passwordHash,
      mustChangePassword: false,
      createdAt: now,
      lastLoginAt: now,
    });
    return true;
  });
  if (!created) redirect("/painel/entrar");
  await startSession(id);
  redirect("/painel");
}

/* ---------- A própria senha ---------- */

/** Primeiro acesso, ou depois de o administrador definir uma senha provisória */
export async function createOwnPassword(_: FormState, form: FormData): Promise<FormState> {
  const account = await getCurrentAccount();
  if (!account) redirect("/painel/entrar");
  if (!account.mustChangePassword) redirect("/painel");

  const password = text(form, "password");
  const problem = passwordProblem(password, account.username);
  if (problem) return { error: problem };
  if (password !== text(form, "confirm")) return { error: PASSWORDS_DIFFER };
  if (await verifyPassword(password, account.passwordHash)) {
    return { error: "Crie uma senha diferente da provisória." };
  }

  await savePassword(account.id, password, false);
  await startSession(account.id);
  redirect("/painel");
}

export async function changeOwnPassword(_: FormState, form: FormData): Promise<FormState> {
  const account = await requireAccount();
  const password = text(form, "password");
  const problem = passwordProblem(password, account.username);
  if (problem) return { error: problem };
  if (password !== text(form, "confirm")) return { error: PASSWORDS_DIFFER };

  const wait = await countAttempt(account.username);
  if (wait) return { error: wait };
  const current = text(form, "current").slice(0, PASSWORD_MAX);
  if (!(await verifyPassword(current, account.passwordHash))) {
    return { error: "A senha atual não confere." };
  }
  if (await verifyPassword(password, account.passwordHash)) {
    return { error: "A senha nova precisa ser diferente da atual." };
  }

  await forgetAttempts(account.username);
  await savePassword(account.id, password, false);
  await startSession(account.id);
  return { done: true };
}

/* ---------- Contas (só o administrador) ---------- */

export interface NewAccount {
  name: string;
  username: string;
  password: string;
  role: AccountRole;
}

export async function createAccount(input: NewAccount): Promise<FormState> {
  await requireAdmin();
  const name = cleanName(String(input.name));
  const username = cleanUsername(String(input.username));
  const password = String(input.password);
  const role: AccountRole = input.role === "admin" ? "admin" : "client";

  if (!name) return { error: "Preencha o nome." };
  const problem = usernameProblem(username) ?? passwordProblem(password, username);
  if (problem) return { error: problem };

  const passwordHash = await hashPassword(password);
  const created = await updateDoc("accounts", (accounts) => {
    if (accounts.some((account) => account.username === username)) return false;
    accounts.push({
      id: randomUUID(),
      username,
      name,
      role,
      passwordHash,
      mustChangePassword: true,
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
    });
    return true;
  });
  if (!created) return { error: `Já existe uma conta com o usuário ${username}.` };
  revalidatePath("/painel/contas");
  return { done: true };
}

/** Senha nova para quem esqueceu. A própria senha se troca em "Minha senha" */
export async function resetPassword(
  accountId: string,
  password: string,
  mustChangePassword: boolean,
): Promise<FormState> {
  const admin = await requireAdmin();
  if (accountId === admin.id) return { error: "Troque a sua senha em Minha senha." };
  const account = (await readDoc("accounts")).find(({ id }) => id === accountId);
  if (!account) return { error: "Essa conta não existe mais." };
  const problem = passwordProblem(String(password), account.username);
  if (problem) return { error: problem };

  await savePassword(account.id, String(password), mustChangePassword !== false);
  await forgetAttempts(account.username);
  revalidatePath("/painel/contas");
  return { done: true };
}

export async function deleteAccount(accountId: string): Promise<FormState> {
  const admin = await requireAdmin();
  if (accountId === admin.id) return { error: "Você não pode excluir a sua própria conta." };
  await updateDoc("accounts", (accounts) => {
    // Dois administradores se excluindo ao mesmo tempo deixariam o painel sem nenhum
    if (!accounts.some(({ id }) => id === admin.id)) return;
    const index = accounts.findIndex(({ id }) => id === accountId);
    if (index !== -1) accounts.splice(index, 1);
  });
  await endSessionsOf(accountId);
  revalidatePath("/painel/contas");
  return { done: true };
}

/* ---------- Conteúdo do site ---------- */

export interface PublishResult {
  ok: boolean;
  /** A sessão terminou: a tela avisa sem perder o que foi digitado */
  expired?: boolean;
  /** Aviso de cada campo que precisa de ajuste */
  errors?: Record<string, string>;
}

/** Conta que pode editar agora, ou null. Aqui não há redirecionamento, para o rascunho não se perder */
async function activeAccount() {
  const account = await getCurrentAccount();
  return account && !account.mustChangePassword ? account : null;
}

export async function publish(changes: [path: string, value: unknown][]): Promise<PublishResult> {
  const account = await activeAccount();
  if (!account) return { ok: false, expired: true };
  const isValid =
    Array.isArray(changes) &&
    changes.length > 0 &&
    changes.length <= EDITABLE_FIELDS.size &&
    changes.every((change) => Array.isArray(change) && typeof change[0] === "string");
  if (!isValid) return { ok: false };

  const errors = await publishChanges(account, changes);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  revalidatePath("/");
  revalidatePath("/links");
  revalidatePath("/painel", "layout");
  return { ok: true };
}

/** Define o que a cliente pode alterar (só o administrador) */
export async function release(paths: string[], released: boolean): Promise<PublishResult> {
  const account = await activeAccount();
  if (account?.role !== "admin") return { ok: false, expired: true };
  if (!Array.isArray(paths)) return { ok: false };
  await setReleased(paths, released === true);
  revalidatePath("/painel", "layout");
  return { ok: true };
}

export interface UploadResult {
  src?: string;
  error?: string;
  expired?: boolean;
}

/** Tipo pelo conteúdo do arquivo: o nome e o tipo informados pelo navegador podem mentir */
function photoExtension(bytes: Uint8Array): "jpg" | "png" | "webp" | null {
  const starts = (offset: number, signature: number[]) =>
    signature.every((byte, index) => bytes[offset + index] === byte);
  if (starts(0, [0xff, 0xd8, 0xff])) return "jpg";
  if (starts(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (starts(0, [0x52, 0x49, 0x46, 0x46]) && starts(8, [0x57, 0x45, 0x42, 0x50])) return "webp";
  return null;
}

/** Guarda a foto, mas ela só aparece no site depois de publicar */
export async function uploadPhoto(path: string, form: FormData): Promise<UploadResult> {
  const account = await activeAccount();
  if (!account) return { expired: true };
  const field = EDITABLE_FIELDS.get(path);
  const takesPhoto = field?.kind === "photo" || field?.kind === "photos";
  if (!takesPhoto || !canEdit(account, field, await getContent())) {
    return { error: "Este item não está liberado para a sua conta." };
  }

  const file = form instanceof FormData ? form.get("photo") : null;
  if (!(file instanceof File) || file.size === 0) return { error: "Escolha uma foto." };
  if (file.size > PHOTO_MAX_BYTES) return { error: "A foto passou de 3 MB. Escolha uma menor." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = photoExtension(bytes);
  if (!extension) return { error: "Esse arquivo não é uma foto JPG, PNG ou WebP." };

  const fileName = `${createHash("sha256").update(bytes).digest("hex").slice(0, 32)}.${extension}`;
  await saveMedia(fileName, bytes);
  return { src: `${MEDIA_ROUTE}${fileName}` };
}
