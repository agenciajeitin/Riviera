import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { StoredAccount, isStoreReady, readDoc, updateDoc } from "./store";

const COOKIE = "rv_painel";
const SESSION_DAYS = 7;
const MINUTE = 60_000;

const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");

/* ---------- Quem está usando o painel ---------- */

export const hasAdmin = cache(async (): Promise<boolean> => {
  const accounts = await readDoc("accounts");
  return accounts.some((account) => account.role === "admin");
});

export const getCurrentAccount = cache(async (): Promise<StoredAccount | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !(await isStoreReady())) return null;
  const [sessions, accounts] = await Promise.all([readDoc("sessions"), readDoc("accounts")]);
  const session = sessions[sha256(token)];
  if (!session || session.expiresAt < Date.now()) return null;
  return accounts.find((account) => account.id === session.accountId) ?? null;
});

/** Conta liberada para usar o painel. Com senha provisória, só a tela de criar a senha abre */
export async function requireAccount(): Promise<StoredAccount> {
  const account = await getCurrentAccount();
  if (!account) redirect("/painel/entrar");
  if (account.mustChangePassword) redirect("/painel/nova-senha");
  return account;
}

export async function requireAdmin(): Promise<StoredAccount> {
  const account = await requireAccount();
  if (account.role !== "admin") redirect("/painel");
  return account;
}

/* ---------- Sessões ---------- */

/** O cookie leva o token; no arquivo fica só o sha256 dele */
export async function startSession(accountId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  await updateDoc("sessions", (sessions) => {
    for (const [key, session] of Object.entries(sessions)) {
      if (session.expiresAt < Date.now()) delete sessions[key];
    }
    sessions[sha256(token)] = { accountId, expiresAt: Date.now() + maxAge * 1000 };
  });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/painel",
    maxAge,
  });
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await updateDoc("sessions", (sessions) => delete sessions[sha256(token)]);
  jar.delete({ name: COOKIE, path: "/painel" });
}

/** Troca de senha e exclusão de conta derrubam todos os acessos abertos dela */
export async function endSessionsOf(accountId: string): Promise<void> {
  await updateDoc("sessions", (sessions) => {
    for (const [key, session] of Object.entries(sessions)) {
      if (session.accountId === accountId) delete sessions[key];
    }
  });
}

/* ---------- Limite de tentativas ---------- */

/** O último endereço da lista é o que o servidor da frente viu; os outros o visitante pode inventar */
async function visitorAddress(): Promise<string> {
  const forwarded = (await headers()).get("x-forwarded-for");
  return forwarded?.split(",").at(-1)?.trim() || "local";
}

async function attemptLimits(username: string) {
  const address = await visitorAddress();
  return [
    { key: sha256(`conta e rede:${username}:${address}`), max: 5, window: 15 * MINUTE },
    { key: sha256(`conta:${username}`), max: 30, window: 60 * MINUTE },
    { key: sha256(`rede:${address}`), max: 30, window: 15 * MINUTE },
  ];
}

/**
 * Conta a tentativa antes de conferir a senha, para que várias ao mesmo tempo não passem.
 * Devolve o aviso quando o limite já foi atingido.
 */
export async function countAttempt(username: string): Promise<string | null> {
  const limits = await attemptLimits(username);
  const now = Date.now();

  const waitUntil = await updateDoc("attempts", (attempts) => {
    for (const [key, times] of Object.entries(attempts)) {
      const recent = times.filter((time) => time > now - 60 * MINUTE);
      if (recent.length > 0) attempts[key] = recent;
      else delete attempts[key];
    }
    let until = 0;
    for (const { key, max, window } of limits) {
      const recent = (attempts[key] ?? []).filter((time) => time > now - window);
      if (recent.length >= max) until = Math.max(until, recent[recent.length - max] + window);
    }
    if (until === 0) {
      for (const { key } of limits) (attempts[key] ??= []).push(now);
    }
    return until;
  });

  if (waitUntil === 0) return null;
  const minutes = Math.max(1, Math.ceil((waitUntil - now) / MINUTE));
  return `Muitas tentativas seguidas. Espere ${minutes} ${minutes === 1 ? "minuto" : "minutos"} e tente de novo.`;
}

/** Senha certa: as tentativas anteriores dessa conta deixam de contar */
export async function forgetAttempts(username: string): Promise<void> {
  const [accountAndAddress, account] = await attemptLimits(username);
  await updateDoc("attempts", (attempts) => {
    delete attempts[accountAndAddress.key];
    delete attempts[account.key];
  });
}

/* ---------- Primeiro administrador ---------- */

/** Em produção, criar o primeiro administrador exige a chave definida no servidor */
export const needsSetupKey = () => process.env.NODE_ENV === "production";
export const hasSetupKey = () => Boolean(process.env.PAINEL_CHAVE?.trim());

export function isSetupKeyRight(key: string): boolean {
  if (!needsSetupKey()) return true;
  if (!hasSetupKey()) return false;
  const expected = createHash("sha256").update(process.env.PAINEL_CHAVE!.trim()).digest();
  return timingSafeEqual(createHash("sha256").update(key.trim()).digest(), expected);
}
