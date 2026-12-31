"use client";

import React, { useId, useState } from "react";
import { Check } from "lucide-react";
import { PASSWORD_MAX, passwordRules } from "@/lib/painel/passwordRules";

interface PasswordFieldProps {
  label: string;
  name?: string;
  autoComplete: "current-password" | "new-password" | "off";
  value: string;
  onChange: (value: string) => void;
  describedBy?: string;
  autoFocus?: boolean;
  /** A provisória nasce visível: quem cria precisa ler para enviar */
  startVisible?: boolean;
}

export function PasswordField({
  label,
  name,
  autoComplete,
  value,
  onChange,
  describedBy,
  autoFocus,
  startVisible = false,
}: PasswordFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(startVisible);
  return (
    <div className="rv-painel-control">
      <label htmlFor={id}>{label}</label>
      <div className="rv-painel-password">
        <input
          id={id}
          name={name}
          className="rv-painel-input"
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={PASSWORD_MAX}
          required
          autoFocus={autoFocus}
          value={value}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          aria-controls={id}
          aria-label={visible ? `Esconder: ${label}` : `Mostrar: ${label}`}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? "Esconder" : "Mostrar"}
        </button>
      </div>
    </div>
  );
}

interface NewPasswordFieldsProps {
  username: string;
  autoFocus?: boolean;
}

/** Senha nova, repetição e a lista do que falta, marcada enquanto a pessoa digita */
export function NewPasswordFields({ username, autoFocus }: NewPasswordFieldsProps) {
  const rulesId = useId();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const rules = [
    ...passwordRules(password, username),
    { label: "As duas iguais", ok: password.length > 0 && password === confirm },
  ];
  return (
    <>
      <PasswordField
        label="Nova senha"
        name="password"
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        describedBy={rulesId}
        autoFocus={autoFocus}
      />
      <PasswordField
        label="Repita a nova senha"
        name="confirm"
        autoComplete="new-password"
        value={confirm}
        onChange={setConfirm}
      />
      <ul id={rulesId} className="rv-painel-rules">
        {rules.map((rule) => (
          <li key={rule.label} data-ok={rule.ok || undefined}>
            <span aria-hidden="true">{rule.ok ? <Check size={12} strokeWidth={3} /> : null}</span>
            {rule.label}
            <span className="sr-only">{rule.ok ? " (cumprido)" : " (falta)"}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
