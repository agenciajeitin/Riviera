"use client";

import React, { useActionState, useState } from "react";
import {
  changeOwnPassword,
  createFirstAdmin,
  createOwnPassword,
  signIn,
} from "@/app/painel/actions";
import { NewPasswordFields, PasswordField } from "./PasswordFields";
import { Control, FormError, PainelButton } from "./ui";

const USERNAME_INPUT = {
  autoComplete: "username",
  autoCapitalize: "none",
  autoCorrect: "off",
  spellCheck: false,
  maxLength: 32,
} as const;

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, {});
  const [password, setPassword] = useState("");
  return (
    <form action={action} className="rv-painel-form">
      <Control
        label="Usuário"
        name="username"
        defaultValue={state.username}
        required
        autoFocus
        {...USERNAME_INPUT}
      />
      <PasswordField
        label="Senha"
        name="password"
        autoComplete="current-password"
        value={password}
        onChange={setPassword}
      />
      <FormError>{state.error}</FormError>
      <PainelButton type="submit" busyLabel={pending && "Entrando..."}>
        Entrar
      </PainelButton>
      <p className="rv-painel-help">Esqueceu a senha? Peça uma nova ao administrador do painel.</p>
    </form>
  );
}

export function FirstAdminForm({ askKey }: { askKey: boolean }) {
  const [state, action, pending] = useActionState(createFirstAdmin, {});
  const [username, setUsername] = useState("");
  const [key, setKey] = useState("");
  return (
    <form action={action} className="rv-painel-form">
      {askKey ? (
        <PasswordField
          label="Chave de instalação"
          name="key"
          autoComplete="off"
          value={key}
          onChange={setKey}
          autoFocus
        />
      ) : null}
      <Control
        label="Seu nome"
        name="name"
        defaultValue={state.name}
        autoComplete="name"
        maxLength={60}
        required
        autoFocus={!askKey}
      />
      <Control
        label="Usuário"
        name="username"
        help="Letras sem acento, números, ponto, hífen ou underline."
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        required
        {...USERNAME_INPUT}
      />
      <NewPasswordFields username={username} />
      <FormError>{state.error}</FormError>
      <PainelButton type="submit" busyLabel={pending && "Criando..."}>
        Criar conta e entrar
      </PainelButton>
    </form>
  );
}

/** Primeiro acesso: troca a senha provisória pela da própria pessoa */
export function OwnPasswordForm({ username }: { username: string }) {
  const [state, action, pending] = useActionState(createOwnPassword, {});
  return (
    <form action={action} className="rv-painel-form">
      {/* Para o navegador guardar a senha no usuário certo */}
      <input type="text" name="username" autoComplete="username" value={username} readOnly hidden />
      <NewPasswordFields username={username} autoFocus />
      <FormError>{state.error}</FormError>
      <PainelButton type="submit" busyLabel={pending && "Salvando..."}>
        Salvar e entrar
      </PainelButton>
    </form>
  );
}

export function ChangePasswordForm({ username }: { username: string }) {
  const [state, action, pending] = useActionState(changeOwnPassword, {});
  // Depois de trocar, um formulário novo e vazio
  const [round, setRound] = useState(0);
  const [handled, setHandled] = useState(state);
  if (state !== handled) {
    setHandled(state);
    if (state.done) setRound(round + 1);
  }
  return (
    <form action={action} className="rv-painel-form">
      <input type="text" name="username" autoComplete="username" value={username} readOnly hidden />
      <ChangePasswordInputs key={round} username={username} />
      <FormError>{state.error}</FormError>
      {state.done && !pending ? (
        <p className="rv-painel-done" role="status">
          Senha trocada. Os outros acessos abertos com a senha antiga foram encerrados.
        </p>
      ) : null}
      <PainelButton type="submit" busyLabel={pending && "Salvando..."}>
        Trocar senha
      </PainelButton>
    </form>
  );
}

function ChangePasswordInputs({ username }: { username: string }) {
  const [current, setCurrent] = useState("");
  return (
    <>
      <PasswordField
        label="Senha atual"
        name="current"
        autoComplete="current-password"
        value={current}
        onChange={setCurrent}
      />
      <NewPasswordFields username={username} />
    </>
  );
}
