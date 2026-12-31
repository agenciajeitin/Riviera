"use client";

import React, { useEffect, useId, useRef } from "react";
import { ArrowLeft, ArrowUpRight, LockOpen, RotateCcw, Undo2 } from "lucide-react";
import type { SiteLink, SitePhoto } from "@/data/landing/siteContent";
import type { FieldKind, FieldValue } from "@/data/painel/editableFields";
import type { EditorField, EditorSection } from "@/lib/painel/content";
import { isSameValue, linkProblem, missingFromDisplayFont } from "@/lib/painel/fieldValues";
import { FieldUpdate, useDraft } from "./DraftProvider";
import { LinksControl } from "./LinksControl";
import { PhotoControl, PhotosControl, photoName } from "./PhotoControls";
import { FieldControlProps, LinesControl, TextControl } from "./TextControls";
import type { EditorItem } from "./VisualEditor";
import type { Selection } from "./preview/protocol";
import { CopyButton, LocalDate, PainelButton, buttonClass, useOrigin } from "./ui";

/* ---------- Lista de itens da seção ---------- */

/** O que o item mostra hoje, em uma linha */
function summaryOf(value: FieldValue): string {
  if (typeof value === "string") return value;
  if (!Array.isArray(value)) return "";
  if (typeof value[0] === "string") return value.filter(Boolean).join(" ");
  const names = value as (SiteLink | SitePhoto)[];
  return "url" in names[0] ? `${names.length} links` : `${names.length} fotos`;
}

const photoOf = (value: FieldValue) =>
  typeof value === "object" && !Array.isArray(value) ? value.src : null;

interface ItemListProps {
  section: EditorSection;
  /** Itens que a cliente também altera. Vazio quando é a própria cliente que está vendo */
  released: string[];
  /** Item que a pessoa estava alterando: a lista abre nele */
  startAt: string | null;
  onSelect: (selection: Selection) => void;
  onHover: (selection: Selection | null) => void;
}

function focusHere(button: HTMLElement | null) {
  button?.focus({ preventScroll: true });
  button?.scrollIntoView({ block: "center" });
}

export function ItemList({ section, released, startAt, onSelect, onHover }: ItemListProps) {
  const { entries, errors } = useDraft();
  const isOwnPage = !section.anchor.startsWith("#");

  return (
    <>
      <header className="rv-painel-panel__head">
        <h1>{section.title}</h1>
        <p>{section.description}</p>
        <p>
          <strong>Clique no site, em cima do que quer mudar,</strong> ou escolha na lista.
        </p>
      </header>
      {isOwnPage ? <PageAddress path={`/${section.anchor}`} /> : null}

      {section.groups.map((group, index) => (
        <section key={index} className="rv-painel-items">
          {group.title ? <h2>{group.title}</h2> : null}
          <ul>
            {group.fields.map((field) => {
              const { path, label } = field;
              const draft = entries.get(path);
              const value = draft?.value ?? field.value;
              const photo = photoOf(value);
              return (
                <li key={path}>
                  <button
                    ref={path === startAt ? focusHere : undefined}
                    type="button"
                    data-error={path in errors || undefined}
                    onClick={() => onSelect({ path })}
                    onPointerEnter={() => onHover({ path })}
                    onPointerLeave={() => onHover(null)}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) onHover({ path });
                    }}
                    onBlur={() => onHover(null)}
                  >
                    <span className="rv-painel-items__text">
                      <span>
                        {label}
                        {draft ? (
                          <span className="rv-painel-dot" title="Não publicado">
                            <span className="sr-only">(não publicado)</span>
                          </span>
                        ) : null}
                      </span>
                      {photo ? null : <span>{summaryOf(value)}</span>}
                    </span>
                    {photo ? <img src={photo} alt="" data-round={field.round || undefined} /> : null}
                    {released.includes(path) ? (
                      <span className="rv-painel-items__open" title="A cliente pode alterar">
                        <LockOpen size={14} aria-hidden="true" />
                        <span className="sr-only">(a cliente pode alterar)</span>
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {section.lastChange ? (
        <p className="rv-painel-help">
          Última alteração: {section.lastChange.by}, <LocalDate iso={section.lastChange.at} />
        </p>
      ) : null}
    </>
  );
}

/* ---------- Página à parte: o endereço que vai para a bio ---------- */

function PageAddress({ path }: { path: string }) {
  const address = useRef<HTMLElement | null>(null);
  const origin = useOrigin();
  return (
    <div className="rv-painel-address">
      <p>
        <strong ref={address}>
          {origin}
          {path}
        </strong>
        Cole este endereço na bio do Instagram. A página não aparece no menu do site nem no Google.
      </p>
      <div>
        <CopyButton source={address}>Copiar endereço</CopyButton>
        <a href={path} target="_blank" className={buttonClass("quiet")}>
          Abrir
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

/* ---------- Liberar para a cliente ---------- */

interface ReleaseListProps {
  section: EditorSection;
  released: string[];
  onRelease: (paths: string[], on: boolean) => void;
  onHover: (selection: Selection | null) => void;
}

export function ReleaseList({ section, released, onRelease, onHover }: ReleaseListProps) {
  const paths = section.groups.flatMap((group) => group.fields.map((field) => field.path));
  const count = paths.filter((path) => released.includes(path)).length;
  return (
    <>
      <header className="rv-painel-panel__head">
        <h1>{section.title}</h1>
        <p>
          <strong>Clique no site para liberar ou bloquear.</strong> O que está em verde, a cliente
          pode alterar.
        </p>
      </header>
      <div className="rv-painel-release" data-some={count > 0 || undefined}>
        <p>
          {count === 0
            ? "Nada liberado aqui: a cliente não vê esta parte no painel dela."
            : `${count} de ${paths.length} itens liberados.`}
        </p>
        <div>
          <PainelButton
            look="quiet"
            disabled={count === paths.length}
            onClick={() => onRelease(paths, true)}
          >
            Liberar todos
          </PainelButton>
          <PainelButton look="quiet" disabled={count === 0} onClick={() => onRelease(paths, false)}>
            Bloquear todos
          </PainelButton>
        </div>
      </div>

      {section.groups.map((group, index) => (
        <section key={index} className="rv-painel-items">
          {group.title ? <h2>{group.title}</h2> : null}
          <ul>
            {group.fields.map(({ path, label }) => (
              <li
                key={path}
                onPointerEnter={() => onHover({ path })}
                onPointerLeave={() => onHover(null)}
              >
                <Switch on={released.includes(path)} onChange={(on) => onRelease([path], on)}>
                  {label}
                </Switch>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

interface SwitchProps {
  on: boolean;
  onChange: (on: boolean) => void;
  children: React.ReactNode;
}

function Switch({ on, onChange, children }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className="rv-painel-switch"
      onClick={() => onChange(!on)}
    >
      {children}
      <span aria-hidden="true" />
    </button>
  );
}

/* ---------- Item escolhido ---------- */

/** Cursor no lugar certo: a linha do título ou o link em que a pessoa clicou */
function inputFor(id: string, field: EditorField, value: FieldValue, index = 0): string | null {
  switch (field.kind) {
    case "photo":
    case "photos":
      return null;
    case "links":
      return `${id}-${index}-label`;
    case "lines":
    case "paragraphs": {
      // Linhas vazias não aparecem no site, então não entram na conta
      const filled = (value as string[]).flatMap((line, position) => (line ? [position] : []));
      return `${id}-${filled[index % filled.length] ?? 0}`;
    }
    default:
      return id;
  }
}

interface ItemEditorProps {
  item: EditorItem;
  index?: number;
  value: FieldValue;
  error?: string;
  /** Muda a cada publicação recusada */
  errorRound: number;
  /** Só para o administrador */
  released?: boolean;
  onRelease: (on: boolean) => void;
  onChange: (update: FieldUpdate) => void;
  onSelect: (selection: Selection | null) => void;
}

export function ItemEditor(props: ItemEditorProps) {
  const { item, index, value, error, errorRound, released, onRelease, onChange, onSelect } = props;
  const { field, section, group } = item;
  const panel = useRef<HTMLDivElement | null>(null);
  const id = useId();
  const labelId = `${id}-label`;
  const notesId = `${id}-notes`;
  const isSingleInput = ["text", "paragraph", "link", "rating"].includes(field.kind);

  // Na galeria, cada foto é editada sozinha, como se fosse um item
  const isOnePhoto = field.kind === "photos" && index !== undefined;
  const part = (whole: FieldValue) => (isOnePhoto ? (whole as SitePhoto[])[index] : whole);
  const [current, published, original] = [value, field.value, field.original].map(part);
  const changePart = (update: FieldUpdate) =>
    onChange((whole) =>
      isOnePhoto
        ? (whole as SitePhoto[]).map((photo, i) => (i === index ? (update(photo) as SitePhoto) : photo))
        : update(whole),
    );

  // Na lista de links, o aviso aparece no próprio link que precisa de ajuste
  const isShownInside = field.kind === "links" && linkProblem(value as SiteLink[], field) !== null;

  const latest = useRef(value);
  const lastIndex = useRef(index);
  useEffect(() => {
    latest.current = value;
  });
  useEffect(() => {
    const closedPhoto = index === undefined ? lastIndex.current : undefined;
    lastIndex.current = index;
    if (closedPhoto !== undefined) return focusHere(document.getElementById(`${id}-${closedPhoto}`));
    // No celular o teclado cobriria a prévia: lá a pessoa toca no campo quando quiser
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const target = inputFor(id, field, latest.current, index);
    const input = target ? document.getElementById(target) : null;
    if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement)) return;
    // A pessoa já está em outro campo do mesmo link
    if (input.closest("li")?.contains(document.activeElement)) return;
    input.focus({ preventScroll: true });
    input.setSelectionRange(input.value.length, input.value.length);
    input.scrollIntoView({ block: "nearest" });
  }, [id, field, index]);

  useEffect(() => {
    if (errorRound === 0) return;
    const wrong = panel.current?.querySelector<HTMLElement>("[aria-invalid]");
    wrong?.focus({ preventScroll: true });
    wrong?.scrollIntoView({ block: "center" });
  }, [errorRound]);

  const back = isOnePhoto
    ? { label: "Todas as fotos", go: () => onSelect({ path: field.path }) }
    : { label: section.title, go: () => onSelect(null) };
  const label = isOnePhoto ? photoName(index) : field.label;
  const about = isOnePhoto
    ? []
    : [group.title && `${group.title}.`, group.help, field.help].filter(Boolean);

  return (
    <div ref={panel} className="rv-painel-edit" data-kind={field.kind}>
      <PainelButton look="quiet" aria-label={`Voltar: ${back.label}`} onClick={back.go}>
        <ArrowLeft size={15} aria-hidden="true" />
        {back.label}
      </PainelButton>
      <header className="rv-painel-panel__head">
        <h1>
          {isSingleInput ? (
            <label id={labelId} htmlFor={id}>
              {label}
            </label>
          ) : (
            <span id={labelId}>{label}</span>
          )}
        </h1>
        {about.length > 0 ? <p>{about.join(" ")}</p> : null}
      </header>

      <FieldControl
        // Foto escolhida no site enquanto outra estava aberta: começa do zero
        key={isOnePhoto ? index : "all"}
        kind={isOnePhoto ? "photo" : field.kind}
        field={field}
        value={current}
        onChange={changePart}
        onIndex={(next) => onSelect({ path: field.path, index: next })}
        inputId={id}
        labelId={labelId}
        notesId={notesId}
        invalid={Boolean(error)}
      />

      <div id={notesId} className="rv-painel-edit__notes">
        {error && !isShownInside ? (
          <p className="rv-painel-error" role="alert">
            {error}
          </p>
        ) : null}
        <FontWarning field={field} value={value} />
        <div>
          {isSameValue(current, published) ? null : (
            <PainelButton look="quiet" onClick={() => changePart(() => published)}>
              <Undo2 size={14} aria-hidden="true" />
              Desfazer
            </PainelButton>
          )}
          {isSameValue(published, original) || isSameValue(current, original) ? null : (
            <PainelButton look="quiet" onClick={() => changePart(() => original)}>
              <RotateCcw size={13} aria-hidden="true" />
              {field.kind === "photos" && !isOnePhoto ? "Voltar todas ao original" : "Voltar ao original"}
            </PainelButton>
          )}
        </div>
      </div>

      {released === undefined || isOnePhoto ? null : (
        <div className="rv-painel-edit__release">
          <Switch on={released} onChange={onRelease}>
            Cliente pode alterar
          </Switch>
        </div>
      )}
    </div>
  );
}

function FieldControl({ kind, ...props }: FieldControlProps<FieldValue> & { kind: FieldKind }) {
  switch (kind) {
    case "photo":
      return <PhotoControl {...props} value={props.value as SitePhoto} />;
    case "photos":
      return <PhotosControl {...props} value={props.value as SitePhoto[]} />;
    case "links":
      return <LinksControl {...props} value={props.value as SiteLink[]} />;
    case "lines":
    case "paragraphs":
      return <LinesControl {...props} value={props.value as string[]} />;
    default:
      return <TextControl {...props} value={props.value as string} />;
  }
}

/** A fonte dos títulos não tem todos os sinais: avisa antes de aparecer estranho no site */
function FontWarning({ field, value }: { field: EditorField; value: FieldValue }) {
  if (field.look !== "display") return null;
  const missing = missingFromDisplayFont([value].flat().join(" "));
  if (missing.length === 0) return null;
  return (
    <p className="rv-painel-help" role="status">
      A letra dos títulos não tem {missing.length === 1 ? "o sinal" : "os sinais"}{" "}
      <strong>{missing.join(" ")}</strong>. No site {missing.length === 1 ? "ele sai" : "eles saem"} em
      outra letra.
    </p>
  );
}
