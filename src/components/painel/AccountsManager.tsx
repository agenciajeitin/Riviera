"use client";

import React, { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { FormState, createAccount, deleteAccount, resetPassword } from "@/app/painel/actions";
import { cleanUsername } from "@/lib/painel/passwordRules";
import { PasswordField } from "./PasswordFields";
import {
  Control,
  CopyButton,
  FormError,
  LocalDate,
  PainelButton,
  PainelDialog,
  buttonClass,
} from "./ui";

export interface AccountSummary {
  id: string;
  name: string;
  username: string;
  isAdmin: boolean;
  isSelf: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
}

type OpenDialog = { kind: "new" } | { kind: "reset" | "delete"; account: AccountSummary } | null;

export function AccountsManager({ accounts }: { accounts: AccountSummary[] }) {
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const close = () => setDialog(null);

  return (
    <>
      <header className="rv-painel-head">
        <div>
          <h1>Contas</h1>
          <p>Quem pode entrar no painel e a senha de cada pessoa.</p>
        </div>
        <PainelButton onClick={() => setDialog({ kind: "new" })}>
          <Plus size={15} aria-hidden="true" />
          Nova conta
        </PainelButton>
      </header>

      <ul className="rv-painel-accounts">
        {accounts.map((account) => (
          <li key={account.id}>
            <div className="rv-painel-accounts__who">
              <h2>{account.name}</h2>
              <p>
                {account.username}
                <span>{account.isAdmin ? "Administrador" : "Cliente"}</span>
              </p>
            </div>
            <p className="rv-painel-accounts__status">
              <AccountStatus account={account} />
            </p>
            <div className="rv-painel-accounts__actions">
              {account.isSelf ? (
                <Link href="/painel/senha" className={buttonClass("quiet")}>
                  Trocar minha senha
                </Link>
              ) : (
                <>
                  <PainelButton
                    look="secondary"
                    aria-label={`Definir senha nova para ${account.name}`}
                    onClick={() => setDialog({ kind: "reset", account })}
                  >
                    Senha nova
                  </PainelButton>
                  <PainelButton
                    look="quiet"
                    aria-label={`Excluir a conta de ${account.name}`}
                    onClick={() => setDialog({ kind: "delete", account })}
                  >
                    Excluir
                  </PainelButton>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>

      {dialog?.kind === "new" ? <NewAccountDialog onClose={close} /> : null}
      {dialog?.kind === "reset" ? (
        <ResetPasswordDialog account={dialog.account} onClose={close} />
      ) : null}
      {dialog?.kind === "delete" ? (
        <DeleteAccountDialog account={dialog.account} onClose={close} />
      ) : null}
    </>
  );
}

function AccountStatus({ account }: { account: AccountSummary }) {
  if (account.isSelf) return "Você está usando esta conta";
  if (!account.lastLoginAt) return "Ainda não entrou";
  if (account.mustChangePassword) return "Vai criar uma senha no próximo acesso";
  return (
    <>
      Último acesso em <LocalDate iso={account.lastLoginAt} />
    </>
  );
}

/* ---------- Senha provisória ---------- */

/** Sem letras e números que se confundem (i, l, 1, o, 0): dá para ditar por telefone */
const EASY_CHARACTERS = "abcdefghjkmnpqrstuvwxyz23456789";

function randomPassword(): string {
  const limit = 256 - (256 % EASY_CHARACTERS.length);
  let password = "";
  while (password.length < 12) {
    for (const byte of crypto.getRandomValues(new Uint8Array(24))) {
      // Descarta a sobra para todas as letras terem a mesma chance
      if (byte < limit && password.length < 12) {
        password += EASY_CHARACTERS[byte % EASY_CHARACTERS.length];
      }
    }
  }
  return password.replace(/(.{4})(?=.)/g, "$1-");
}

interface TemporaryPasswordProps {
  value: string;
  onChange: (password: string) => void;
}

function TemporaryPassword({ value, onChange }: TemporaryPasswordProps) {
  return (
    <div className="rv-painel-temporary">
      <PasswordField
        label="Senha provisória"
        autoComplete="off"
        value={value}
        onChange={onChange}
        startVisible
      />
      <PainelButton look="quiet" onClick={() => onChange(randomPassword())}>
        Gerar outra
      </PainelButton>
    </div>
  );
}

/* ---------- Dados para enviar à pessoa ---------- */

interface AccessDetailsProps {
  username: string;
  password: string;
  mustChangePassword: boolean;
  onClose: () => void;
}

function AccessDetails({ username, password, mustChangePassword, onClose }: AccessDetailsProps) {
  const details = useRef<HTMLPreElement | null>(null);
  const message = [
    "Painel do site da Riviera Beauty",
    `Endereço: ${window.location.origin}/painel`,
    `Usuário: ${username}`,
    `Senha: ${password}`,
    ...(mustChangePassword
      ? ["No primeiro acesso, o painel pede para você criar a sua própria senha."]
      : []),
  ].join("\n");

  return (
    <>
      <p>Envie estes dados para a pessoa. A senha não aparece de novo depois que você fechar.</p>
      <pre ref={details} className="rv-painel-access-text">
        {message}
      </pre>
      <div className="rv-painel-dialog__foot">
        <CopyButton source={details}>Copiar acesso</CopyButton>
        <PainelButton onClick={onClose}>Concluir</PainelButton>
      </div>
    </>
  );
}

/* ---------- Janelas ---------- */

/** Executa a ação e guarda o aviso de erro; quando dá certo, chama onDone */
function useAccountAction(onDone: () => void) {
  const [error, setError] = useState<string>();
  const [busy, startAction] = useTransition();
  const run = (action: () => Promise<FormState>) =>
    startAction(async () => {
      setError(undefined);
      const result = await action();
      if (result?.done) onDone();
      else setError(result?.error);
    });
  return { error, busy, run };
}

function NewAccountDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<"client" | "admin">("client");
  const [password, setPassword] = useState(randomPassword);
  const [created, setCreated] = useState(false);
  const { error, busy, run } = useAccountAction(() => setCreated(true));

  if (created) {
    return (
      <PainelDialog title="Conta criada" onClose={onClose}>
        <AccessDetails
          username={cleanUsername(username)}
          password={password.trim()}
          mustChangePassword
          onClose={onClose}
        />
      </PainelDialog>
    );
  }

  return (
    <PainelDialog title="Nova conta" onClose={onClose}>
      <form
        className="rv-painel-form"
        onSubmit={(event) => {
          event.preventDefault();
          run(() => createAccount({ name, username, password, role }));
        }}
      >
        <Control
          label="Nome"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="off"
          maxLength={60}
          required
        />
        <Control
          label="Usuário"
          help="Letras sem acento, números, ponto, hífen ou underline."
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={32}
          required
        />
        <fieldset className="rv-painel-roles">
          <legend>Tipo de conta</legend>
          <label>
            <input type="radio" name="role" checked={role === "client"} onChange={() => setRole("client")} />
            <span>
              <strong>Cliente</strong>
              Altera só o que você liberar.
            </span>
          </label>
          <label>
            <input type="radio" name="role" checked={role === "admin"} onChange={() => setRole("admin")} />
            <span>
              <strong>Administrador</strong>
              Altera tudo, libera itens e cuida das contas.
            </span>
          </label>
        </fieldset>
        <TemporaryPassword value={password} onChange={setPassword} />
        <p className="rv-painel-help">
          No primeiro acesso, o painel pede para a pessoa criar a própria senha.
        </p>
        <FormError>{error}</FormError>
        <div className="rv-painel-dialog__foot">
          <PainelButton look="quiet" onClick={onClose}>
            Cancelar
          </PainelButton>
          <PainelButton type="submit" busyLabel={busy && "Criando..."}>
            Criar conta
          </PainelButton>
        </div>
      </form>
    </PainelDialog>
  );
}

interface AccountDialogProps {
  account: AccountSummary;
  onClose: () => void;
}

function ResetPasswordDialog({ account, onClose }: AccountDialogProps) {
  const [password, setPassword] = useState(randomPassword);
  const [mustChange, setMustChange] = useState(true);
  const [saved, setSaved] = useState(false);
  const { error, busy, run } = useAccountAction(() => setSaved(true));

  if (saved) {
    return (
      <PainelDialog title="Senha nova salva" onClose={onClose}>
        <AccessDetails
          username={account.username}
          password={password.trim()}
          mustChangePassword={mustChange}
          onClose={onClose}
        />
      </PainelDialog>
    );
  }

  return (
    <PainelDialog title={`Senha nova para ${account.name}`} onClose={onClose}>
      <form
        className="rv-painel-form"
        onSubmit={(event) => {
          event.preventDefault();
          run(() => resetPassword(account.id, password, mustChange));
        }}
      >
        <p>A senha atual deixa de valer e os acessos abertos dessa conta são encerrados.</p>
        <TemporaryPassword value={password} onChange={setPassword} />
        <label className="rv-painel-check">
          <input
            type="checkbox"
            checked={mustChange}
            onChange={(event) => setMustChange(event.target.checked)}
          />
          Pedir para a pessoa criar a própria senha no próximo acesso
        </label>
        <FormError>{error}</FormError>
        <div className="rv-painel-dialog__foot">
          <PainelButton look="quiet" onClick={onClose}>
            Cancelar
          </PainelButton>
          <PainelButton type="submit" busyLabel={busy && "Salvando..."}>
            Salvar senha nova
          </PainelButton>
        </div>
      </form>
    </PainelDialog>
  );
}

function DeleteAccountDialog({ account, onClose }: AccountDialogProps) {
  const { error, busy, run } = useAccountAction(onClose);
  return (
    <PainelDialog title={`Excluir a conta de ${account.name}?`} onClose={onClose}>
      <p>
        Essa pessoa perde o acesso ao painel na hora. O que ela já publicou continua no site.
      </p>
      <FormError>{error}</FormError>
      <div className="rv-painel-dialog__foot">
        <PainelButton look="quiet" onClick={onClose}>
          Cancelar
        </PainelButton>
        <PainelButton
          look="danger"
          busyLabel={busy && "Excluindo..."}
          onClick={() => run(() => deleteAccount(account.id))}
        >
          Excluir conta
        </PainelButton>
      </div>
    </PainelDialog>
  );
}
