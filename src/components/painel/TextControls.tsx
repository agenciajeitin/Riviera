"use client";

import React, { useLayoutEffect, useRef } from "react";
import type { EditorField } from "@/lib/painel/content";
import { maxOfLine, requiredLines } from "@/lib/painel/fieldValues";
import type { FieldUpdate } from "./DraftProvider";

export interface FieldControlProps<Value> {
  field: EditorField;
  value: Value;
  onChange: (update: FieldUpdate) => void;
  /** Qual foto ou link está em uso: a prévia acompanha. Sem número, a lista toda */
  onIndex: (index?: number) => void;
  /** Ids do rótulo e dos avisos, para leitores de tela */
  inputId: string;
  labelId: string;
  notesId: string;
  invalid: boolean;
}

/* O site é em inglês: a correção ortográfica do navegador acompanha */
export const SITE_TEXT = { lang: "en", spellCheck: true, autoComplete: "off" } as const;

/* Endereço ou número: sem correção nem maiúscula automática */
export const ADDRESS_TEXT = {
  autoComplete: "off",
  autoCapitalize: "none",
  spellCheck: false,
} as const;

/** Só aparece com o cursor no campo ou perto do limite */
export function Count({ length, max }: { length: number; max?: number }) {
  if (!max) return null;
  return (
    <span className="rv-painel-count" data-near={length >= max * 0.9 || undefined} aria-hidden="true">
      {length}/{max}
    </span>
  );
}

/** Caixa de texto que cresce junto com o conteúdo, sem barra de rolagem */
function GrowingText(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    let width = 0;
    const fit = () => {
      if (box.clientWidth === width) return;
      width = box.clientWidth;
      box.style.height = "auto";
      box.style.height = `${box.scrollHeight + box.offsetHeight - box.clientHeight}px`;
    };
    fit();
    const watcher = new ResizeObserver(fit);
    watcher.observe(box);
    // A fonte do site muda a altura quando termina de carregar
    let mounted = true;
    document.fonts.ready.then(() => {
      if (!mounted) return;
      width = 0;
      fit();
    });
    return () => {
      mounted = false;
      watcher.disconnect();
    };
  }, [props.value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      // O texto corre sozinho no site: não há quebra de linha para guardar
      onKeyDown={(event) => {
        if (event.key === "Enter" && !event.nativeEvent.isComposing) event.preventDefault();
      }}
      {...props}
    />
  );
}

const oneLine = (text: string) => text.replace(/\s*[\r\n]+\s*/g, " ");

/* ---------- Texto, link e nota ---------- */

export function TextControl(props: FieldControlProps<string>) {
  const { field, value, onChange, inputId, notesId, invalid } = props;
  const isDisplay = field.look === "display";
  const shared = {
    id: inputId,
    value,
    maxLength: field.max,
    "aria-describedby": notesId,
    "aria-invalid": invalid || undefined,
    className: isDisplay ? "rv-painel-sheet__line" : "rv-painel-input",
  };

  let input: React.ReactNode;
  if (field.kind === "paragraph") {
    input = (
      <GrowingText
        {...shared}
        {...SITE_TEXT}
        onChange={(event) => onChange(() => oneLine(event.target.value))}
      />
    );
  } else {
    const isText = field.kind === "text";
    input = (
      <input
        type="text"
        inputMode={field.kind === "link" ? "url" : field.kind === "rating" ? "decimal" : undefined}
        {...shared}
        {...(isText ? SITE_TEXT : ADDRESS_TEXT)}
        onChange={(event) => onChange(() => event.target.value)}
      />
    );
  }

  return (
    <div
      className={isDisplay ? "rv-painel-sheet" : "rv-painel-box"}
      data-size={field.kind === "paragraph" ? "small" : "medium"}
      data-short={field.kind === "rating" || (field.max ?? 99) <= 10 || undefined}
    >
      <div className="rv-painel-line">
        {input}
        <Count length={value.length} max={field.max} />
      </div>
    </div>
  );
}

/* ---------- Várias linhas ---------- */

export function LinesControl(props: FieldControlProps<string[]>) {
  const { field, value, onChange, inputId, labelId, notesId, invalid } = props;
  const isParagraphs = field.kind === "paragraphs";
  const isDisplay = field.look === "display";
  // Linha comprida quebra dentro da caixa, para aparecer inteira no celular
  const wraps = isParagraphs || (!isDisplay && (field.max ?? 0) > 40);
  const required = requiredLines(field);
  const lineName = isParagraphs ? "Parágrafo" : "Linha";

  const setLine = (index: number, text: string) =>
    onChange((current) => (current as string[]).map((line, i) => (i === index ? text : line)));

  // Enter passa para a linha de baixo, como em um texto normal
  const goDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    document.getElementById(`${inputId}-${index + 1}`)?.focus();
  };

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      aria-describedby={notesId}
      className={isDisplay ? "rv-painel-sheet" : "rv-painel-box"}
      data-size="large"
    >
      {value.map((line, index) => {
        const isRequired = index < required;
        const max = maxOfLine(field, index);
        const shared = {
          id: `${inputId}-${index}`,
          value: line,
          maxLength: max,
          placeholder: isRequired ? undefined : `${lineName} ${index + 1} (opcional)`,
          "aria-label": `${field.label}, ${lineName.toLowerCase()} ${index + 1}`,
          "aria-invalid": (invalid && isRequired && !line.trim()) || undefined,
          className: isDisplay ? "rv-painel-sheet__line" : "rv-painel-input",
        };
        return (
          <div key={index} className="rv-painel-line">
            {wraps ? (
              <GrowingText
                {...shared}
                {...SITE_TEXT}
                onChange={(event) => setLine(index, oneLine(event.target.value))}
                onKeyDown={(event) => goDown(event, index)}
              />
            ) : (
              <input
                type="text"
                {...shared}
                {...SITE_TEXT}
                onChange={(event) => setLine(index, event.target.value)}
                onKeyDown={(event) => goDown(event, index)}
              />
            )}
            <Count length={line.length} max={max} />
          </div>
        );
      })}
    </div>
  );
}
