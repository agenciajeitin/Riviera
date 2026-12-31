"use client";

import React, { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Copy, X } from "lucide-react";

/* ---------- Botões: os mesmos do site ---------- */

const BUTTON_LOOKS = {
  primary: "rv-services-stage__btn rv-services-stage__btn--primary rv-painel-btn",
  secondary: "rv-services-stage__btn rv-services-stage__btn--fresha rv-painel-btn",
  danger: "rv-services-stage__btn rv-services-stage__btn--primary rv-painel-btn rv-painel-btn--danger",
  quiet: "rv-painel-quiet",
};

export type ButtonLook = keyof typeof BUTTON_LOOKS;

export const buttonClass = (look: ButtonLook) => BUTTON_LOOKS[look];

interface PainelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  look?: ButtonLook;
  /** Texto enquanto a ação acontece. O botão fica parado até ela terminar */
  busyLabel?: string | false;
}

export function PainelButton({
  look = "primary",
  busyLabel,
  type = "button",
  disabled,
  children,
  ...rest
}: PainelButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass(look)}
      disabled={disabled || Boolean(busyLabel)}
      aria-busy={busyLabel ? true : undefined}
      {...rest}
    >
      {busyLabel || children}
    </button>
  );
}

interface CopyButtonProps {
  /** Elemento com o texto que a pessoa está vendo */
  source: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}

export function CopyButton({ source, children }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!source.current) return;
    try {
      await navigator.clipboard.writeText(source.current.textContent ?? "");
      setCopied(true);
    } catch {
      // Sem acesso à área de transferência: deixa o texto selecionado para copiar à mão
      window.getSelection()?.selectAllChildren(source.current);
    }
  };
  return (
    <PainelButton look="secondary" onClick={copy}>
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      {copied ? "Copiado" : children}
    </PainelButton>
  );
}

/* ---------- Avisos ---------- */

export function FormError({ children }: { children?: React.ReactNode }) {
  return children ? (
    <p className="rv-painel-error" role="alert">
      {children}
    </p>
  ) : null;
}

/* ---------- Campo de formulário (entrar, contas, senha) ---------- */

interface ControlProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  help?: string;
}

export function Control({ label, help, ...input }: ControlProps) {
  const id = useId();
  return (
    <div className="rv-painel-control">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className="rv-painel-input"
        aria-describedby={help ? `${id}-help` : undefined}
        {...input}
      />
      {help ? (
        <p id={`${id}-help`} className="rv-painel-help">
          {help}
        </p>
      ) : null}
    </div>
  );
}

/* ---------- Janela ---------- */

interface PainelDialogProps {
  title: string;
  /** Fecha com Esc, pelo X ou pelos botões da própria janela */
  onClose: () => void;
  children: React.ReactNode;
}

export function PainelDialog({ title, onClose, children }: PainelDialogProps) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  // Em layout effect para fechar antes de a janela sair da página:
  // só assim o navegador devolve o foco ao botão que a abriu
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    dialog?.querySelector<HTMLElement>("form input")?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="rv-painel-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="rv-painel-dialog__head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="rv-painel-icon" aria-label="Fechar" onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

/* ---------- O que só o navegador sabe ---------- */

const noChanges = () => () => {};

/** Domínio em que o painel está aberto, ex.: https://www.site.com. Vazio no servidor */
export function useOrigin(): string {
  return useSyncExternalStore(
    noChanges,
    () => window.location.origin,
    () => "",
  );
}

/** Data no horário de quem está vendo: o servidor não sabe o fuso do visitante */
export function LocalDate({ iso }: { iso: string }) {
  const text = useSyncExternalStore(
    noChanges,
    () => new Date(iso).toLocaleString("pt-BR", { dateStyle: "long", timeStyle: "short" }),
    () => "",
  );
  return <time dateTime={iso}>{text}</time>;
}
