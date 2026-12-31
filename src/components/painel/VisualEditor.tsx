"use client";

import React, {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useOptimistic,
  useRef,
  useState,
} from "react";
import { release } from "@/app/painel/actions";
import type { SiteOverrides } from "@/data/landing/siteContent";
import type { EditorField, EditorSection } from "@/lib/painel/content";
import { checkValue } from "@/lib/painel/fieldValues";
import { useDraft } from "./DraftProvider";
import { ItemEditor, ItemList, ReleaseList } from "./ItemPanel";
import { PreviewStage, PreviewStageHandle } from "./PreviewStage";
import { PublishBar } from "./PublishBar";
import type { PreviewState, Selection } from "./preview/protocol";

interface VisualEditorProps {
  sections: EditorSection[];
  isAdmin: boolean;
  /** Seção que abre primeiro */
  startAt: string;
}

export interface EditorItem {
  field: EditorField;
  section: EditorSection;
  group: EditorSection["groups"][number];
}

export function VisualEditor({ sections, isAdmin, startAt }: VisualEditorProps) {
  const { entries, errors, errorRound, change, setStatus } = useDraft();
  const stage = useRef<PreviewStageHandle | null>(null);
  const [anchor, setAnchor] = useState(startAt);
  const [selected, setSelected] = useState<Selection | null>(null);
  /** Item que acabou de ser fechado: a lista volta nele */
  const [closed, setClosed] = useState<string | null>(null);
  const [hovered, setHovered] = useState<Selection | null>(null);
  const [mode, setMode] = useState<PreviewState["mode"]>("edit");

  const items = useMemo(
    () =>
      new Map<string, EditorItem>(
        sections.flatMap((section) =>
          section.groups.flatMap((group) =>
            group.fields.map((field) => [field.path, { field, section, group }] as const),
          ),
        ),
      ),
    [sections],
  );
  const editable = useMemo(() => [...items.keys()], [items]);

  // A cliente pode passar por uma parte do site que não está liberada para ela
  const section = sections.find((item) => item.anchor === anchor);
  const item = selected && mode === "edit" ? items.get(selected.path) : undefined;

  /** O que a prévia mostra: o publicado, com o rascunho por cima, já como vai sair no site */
  const values = useMemo(() => {
    const next: SiteOverrides = {};
    for (const { field } of items.values()) next[field.path] = field.value;
    for (const [path, { field, value }] of entries) {
      const result = checkValue(field, value);
      next[path] = result.error === undefined ? result.value : value;
    }
    return next;
  }, [items, entries]);

  /* ---------- Liberação ---------- */

  const stored = useMemo(
    () => editable.filter((path) => items.get(path)!.field.released),
    [editable, items],
  );
  // O interruptor responde na hora; se o servidor recusar, volta sozinho
  const [released, showReleased] = useOptimistic(
    stored,
    (current: string[], next: { paths: string[]; on: boolean }) =>
      next.on
        ? [...new Set([...current, ...next.paths])]
        : current.filter((path) => !next.paths.includes(path)),
  );
  const setReleased = (paths: string[], on: boolean) => {
    setStatus("idle");
    startTransition(async () => {
      showReleased({ paths, on });
      const result = await release(paths, on).catch(() => null);
      if (!result?.ok) startTransition(() => setStatus(result?.expired ? "expired" : "failed"));
    });
  };

  /* ---------- Escolher e navegar ---------- */

  const select = (selection: Selection | null) => {
    // A lista sai da tela sem avisar que o mouse saiu dela
    setHovered(null);
    setClosed(selected?.path ?? null);
    setSelected(selection);
  };

  const pick = (selection: Selection | null) => {
    if (mode === "edit") return select(selection);
    if (selection) setReleased([selection.path], !released.includes(selection.path));
  };

  const goTo = (next: EditorSection) => {
    setClosed(null);
    setSelected(null);
    setAnchor(next.anchor);
    stage.current?.visit(next.anchor);
  };

  const changeMode = (next: PreviewState["mode"]) => {
    setClosed(null);
    setSelected(null);
    setMode(next);
  };

  // Publicação recusada: abre o primeiro item com aviso
  const latest = useRef({ errors, items, selected });
  useEffect(() => {
    latest.current = { errors, items, selected };
  });
  useEffect(() => {
    if (errorRound === 0) return;
    const { errors: found, items: all, selected: current } = latest.current;
    if (current && current.path in found) return;
    const wrong = Object.keys(found)
      .map((path) => all.get(path))
      .find(Boolean);
    if (!wrong) return;
    setMode("edit");
    setAnchor(wrong.section.anchor);
    setSelected({ path: wrong.field.path });
  }, [errorRound]);

  // Recarregar a página volta para a mesma seção, e a aba dela fica sempre à vista
  const sectionId = section?.id;
  const tabs = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!sectionId) return;
    window.history.replaceState(null, "", `/painel?secao=${sectionId}`);
    const tab = tabs.current?.querySelector("[aria-current]");
    tab?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [sectionId]);

  // Esc solta o item escolhido
  const selectedPath = selected?.path;
  useEffect(() => {
    if (!selectedPath) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setClosed(selectedPath);
      setSelected(null);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [selectedPath]);

  const hover = useCallback((selection: Selection | null) => setHovered(selection), []);
  const preview = useMemo(
    () => ({ values, editable, released, selected, hovered, mode, hints: !isAdmin }),
    [values, editable, released, selected, hovered, mode, isAdmin],
  );
  const drafted = new Set([...entries.keys()].map((path) => items.get(path)?.section.id));

  return (
    <div className="rv-painel-editor" data-open={item ? "" : undefined}>
      <PreviewStage
        ref={stage}
        page={anchor === "links" ? "links" : "site"}
        anchor={anchor}
        preview={preview}
        onPick={pick}
        onHover={hover}
        onArrive={setAnchor}
      >
        <nav ref={tabs} className="rv-painel-tabs" aria-label="Partes do site">
          {sections.map((tab) => {
            const paths = tab.groups.flatMap((group) => group.fields.map((field) => field.path));
            const open = paths.filter((path) => released.includes(path)).length;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={tab.id === sectionId ? "true" : undefined}
                onClick={() => goTo(tab)}
              >
                {tab.title}
                {mode === "release" ? (
                  <span className="rv-painel-tabs__count" data-some={open > 0 || undefined}>
                    {open}/{paths.length}
                  </span>
                ) : drafted.has(tab.id) ? (
                  <span className="rv-painel-dot" title="Alterações para publicar">
                    <span className="sr-only">(alterações para publicar)</span>
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </PreviewStage>

      <aside className="rv-painel-panel" aria-label="Alterar o site">
        {isAdmin ? (
          <div className="rv-painel-modes" role="group" aria-label="O que o clique no site faz">
            <button
              type="button"
              aria-pressed={mode === "edit"}
              onClick={() => changeMode("edit")}
            >
              Editar
            </button>
            <button
              type="button"
              aria-pressed={mode === "release"}
              onClick={() => changeMode("release")}
            >
              Liberar para a cliente
            </button>
          </div>
        ) : null}

        <div key={item?.field.path ?? sectionId} className="rv-painel-panel__body">
          {item && selected ? (
            <ItemEditor
              item={item}
              index={selected.index}
              value={entries.get(item.field.path)?.value ?? item.field.value}
              error={errors[item.field.path]}
              errorRound={errorRound}
              released={isAdmin ? released.includes(item.field.path) : undefined}
              onRelease={(on) => setReleased([item.field.path], on)}
              onChange={(update) =>
                change(
                  { field: item.field, sectionId: item.section.id, sectionTitle: item.section.title },
                  update,
                )
              }
              onSelect={select}
            />
          ) : section && mode === "release" ? (
            <ReleaseList
              section={section}
              released={released}
              onRelease={setReleased}
              onHover={hover}
            />
          ) : section ? (
            <ItemList
              section={section}
              released={isAdmin ? released : []}
              startAt={closed}
              onSelect={select}
              onHover={hover}
            />
          ) : (
            <header className="rv-painel-panel__head">
              <h1>Só para ver</h1>
              <p>Esta parte do site não está liberada para você alterar.</p>
            </header>
          )}
        </div>

        <PublishBar anchor={anchor} />
      </aside>
    </div>
  );
}
