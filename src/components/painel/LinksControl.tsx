"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { LinkIcon } from "@/components/links/LinkIcon";
import type { SiteLink } from "@/data/landing/siteContent";
import { isSameValue, linkProblem } from "@/lib/painel/fieldValues";
import { ADDRESS_TEXT, Count, FieldControlProps, SITE_TEXT } from "./TextControls";
import { PainelButton, useOrigin } from "./ui";

interface Removed {
  link: SiteLink;
  index: number;
  /** Como a lista ficou. Se ela mudar depois, não há mais o que desfazer */
  rest: SiteLink[];
}

const insert = (links: SiteLink[], index: number, link: SiteLink) => [
  ...links.slice(0, index),
  link,
  ...links.slice(index),
];

const without = (links: SiteLink[], index: number) => links.filter((_, i) => i !== index);

/** Lista de links: cada um é editado no próprio botão, como ele aparece na página */
export function LinksControl(props: FieldControlProps<SiteLink[]>) {
  const { field, value: links, onChange, onIndex, inputId, labelId, notesId, invalid } = props;
  const origin = useOrigin();
  const [removed, setRemoved] = useState<Removed | null>(null);
  const focusNext = useRef<string | null>(null);
  const problem = invalid ? linkProblem(links, field) : null;
  const problemId = `${inputId}-problem`;
  const idOf = (index: number, part: string) => `${inputId}-${index}-${part}`;
  const last = links.length - 1;

  // Quando a lista muda, o foco acompanha o link em que a pessoa está mexendo
  useEffect(() => {
    if (!focusNext.current) return;
    document.getElementById(focusNext.current)?.focus();
    focusNext.current = null;
  });

  const edit = (update: (links: SiteLink[]) => SiteLink[], focus?: string) => {
    focusNext.current = focus ?? null;
    onChange((current) => update(current as SiteLink[]));
  };

  const setPart = (index: number, part: keyof SiteLink, text: string) =>
    edit((current) =>
      current.map((link, i) => (i === index ? { ...link, [part]: text } : link)),
    );

  const move = (from: number, to: number) => {
    // No topo e no fim da lista, um dos dois botões não tem para onde ir
    const button = to === 0 || (to > from && to !== last) ? "down" : "up";
    edit((current) => insert(without(current, from), to, current[from]), idOf(to, button));
  };

  const remove = (index: number) => {
    setRemoved({ link: links[index], index, rest: without(links, index) });
    edit((current) => without(current, index), `${inputId}-undo`);
  };

  const canUndo = removed !== null && isSameValue(links, removed.rest);
  const undo = () => {
    if (!removed) return;
    const { link, index } = removed;
    edit((current) => insert(current, index, link), idOf(index, "remove"));
  };

  const add = () =>
    edit((current) => [...current, { label: "", url: "" }], idOf(links.length, "label"));

  return (
    <div role="group" aria-labelledby={labelId} aria-describedby={notesId}>
      <ol className="rv-painel-links">
        {links.map((link, index) => {
          const name = link.label.trim() || `link ${index + 1}`;
          const isWrong = problem?.index === index;
          const markWrong = (part: keyof SiteLink) =>
            isWrong && problem.part === part
              ? { "aria-invalid": true, "aria-describedby": problemId }
              : null;
          return (
            <li key={index} onFocus={() => onIndex(index)}>
              <div className="rv-painel-line rv-painel-links__button" data-main={index === 0 || undefined}>
                <LinkIcon url={link.url} />
                <input
                  type="text"
                  id={idOf(index, "label")}
                  aria-label={`Texto do link ${index + 1}`}
                  placeholder="Texto do botão"
                  maxLength={field.max}
                  value={link.label}
                  {...SITE_TEXT}
                  {...markWrong("label")}
                  onChange={(event) => setPart(index, "label", event.target.value)}
                />
                <Count length={link.label.length} max={field.max} />
              </div>
              <div className="rv-painel-links__address">
                <input
                  type="text"
                  inputMode="url"
                  className="rv-painel-input"
                  aria-label={`Endereço do link ${index + 1}`}
                  placeholder="Cole o endereço aqui"
                  // Página do próprio site: aparece com o endereço completo e é guardada sem ele
                  value={link.url.startsWith("/") ? origin + link.url : link.url}
                  {...ADDRESS_TEXT}
                  {...markWrong("url")}
                  onChange={(event) => {
                    const text = event.target.value;
                    const isOwn = origin !== "" && text.startsWith(`${origin}/`);
                    setPart(index, "url", isOwn ? text.slice(origin.length) : text);
                  }}
                />
                <button
                  type="button"
                  id={idOf(index, "up")}
                  className="rv-painel-icon"
                  aria-label={`Subir ${name}`}
                  disabled={index === 0}
                  onClick={() => move(index, index - 1)}
                >
                  <ArrowUp size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  id={idOf(index, "down")}
                  className="rv-painel-icon"
                  aria-label={`Descer ${name}`}
                  disabled={index === last}
                  onClick={() => move(index, index + 1)}
                >
                  <ArrowDown size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  id={idOf(index, "remove")}
                  className="rv-painel-icon"
                  aria-label={`Remover ${name}`}
                  disabled={last === 0}
                  onClick={() => remove(index)}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
              {isWrong ? (
                <p id={problemId} className="rv-painel-error" role="alert">
                  {problem.error}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="rv-painel-links__foot" onFocus={() => onIndex()}>
        <PainelButton
          look="secondary"
          disabled={links.length >= (field.maxItems ?? Infinity)}
          onClick={add}
        >
          <Plus size={15} aria-hidden="true" />
          Adicionar link
        </PainelButton>
        <p className="rv-painel-help" role="status">
          {canUndo ? `${removed.link.label.trim() || "O link"} saiu da lista.` : null}
          {links.length === field.maxItems ? `O limite é de ${field.maxItems} links.` : null}
        </p>
        {canUndo ? (
          <PainelButton id={`${inputId}-undo`} look="quiet" onClick={undo}>
            Desfazer
          </PainelButton>
        ) : null}
      </div>
    </div>
  );
}
