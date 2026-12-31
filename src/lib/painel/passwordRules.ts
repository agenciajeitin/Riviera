/* ============================================================
   PAINEL: REGRAS DE SENHA E DE USUÁRIO
   Usadas nas telas (lista que vai marcando) e conferidas no servidor.
   ============================================================ */

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

export interface PasswordRule {
  label: string;
  problem: string;
  ok: boolean;
}

const OBVIOUS = new Set([
  "senha",
  "minhasenha",
  "senhaprovisoria",
  "password",
  "riviera",
  "rivierabeauty",
  "beauty",
  "salao",
  "cabelo",
  "nanoplastia",
  "nanoplasty",
  "sydney",
  "australia",
  "painel",
  "admin",
  "administrador",
  "cliente",
  "acesso",
  "mudar",
  "trocar",
  "teste",
  "qwerty",
  "qwertyuiop",
  "asdfghjkl",
  "abcdefgh",
  "iloveyou",
]);

const plain = (text: string) =>
  text
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

/** "Maria2024" e "senha123" são a palavra óbvia com números em volta */
function isObvious(password: string, username: string): boolean {
  const word = plain(password).replace(/^\d+|\d+$/g, "");
  if (/^(.)\1*$/.test(word)) return true;
  return OBVIOUS.has(word) || word === plain(username).replace(/^\d+|\d+$/g, "");
}

export function passwordRules(password: string, username: string): PasswordRule[] {
  const text = cleanPassword(password);
  const hasLetter = /\p{L}/u.test(text);
  return [
    {
      label: `Pelo menos ${PASSWORD_MIN} caracteres`,
      problem: `A senha precisa de pelo menos ${PASSWORD_MIN} caracteres.`,
      ok: text.length >= PASSWORD_MIN,
    },
    {
      label: "Pelo menos uma letra",
      problem: "A senha precisa de pelo menos uma letra.",
      ok: hasLetter,
    },
    {
      label: "Nada óbvio, como o seu usuário ou senha123",
      problem: "Essa senha é fácil de adivinhar. Escolha outra.",
      ok: text.length > 0 && hasLetter && !isObvious(text, username),
    },
  ];
}

/** Mesmo texto digitado em teclados diferentes gera a mesma senha; espaços nas pontas não contam */
export function cleanPassword(password: string): string {
  return password.normalize("NFKC").trim();
}

/** Primeira regra que falta cumprir, ou null se a senha serve */
export function passwordProblem(password: string, username: string): string | null {
  if (cleanPassword(password).length > PASSWORD_MAX) {
    return `Use no máximo ${PASSWORD_MAX} caracteres.`;
  }
  return passwordRules(password, username).find((rule) => !rule.ok)?.problem ?? null;
}

export const cleanUsername = (username: string) => username.trim().toLowerCase();

export function usernameProblem(username: string): string | null {
  return /^[a-z0-9][a-z0-9._-]{2,31}$/.test(username)
    ? null
    : "Use de 3 a 32 letras sem acento, números, ponto, hífen ou underline.";
}
