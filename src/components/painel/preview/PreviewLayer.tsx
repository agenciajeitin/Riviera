"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Lock, LockOpen } from "lucide-react";
import { EDITABLE_FIELDS, EDITABLE_SECTIONS, EditableField } from "@/data/painel/editableFields";
import {
  FromPreview,
  PreviewPage,
  PreviewState,
  Selection,
  ToPreview,
  listen,
  send,
} from "./protocol";
import {
  OPEN_GALLERY,
  bringPhoto,
  follow,
  goBack,
  Place,
  jumpTo,
  rehearse,
  sceneOf,
  setGalleryOpen,
  setOpenStacks,
  stackOf,
  visitSection,
  whereIs,
} from "./scenes";
import { Spot, elementsOf, outlineOf, spotNear, union, visibleElements } from "./spots";

const PAGE_ANCHORS: Record<PreviewPage, string[]> = {
  site: EDITABLE_SECTIONS.map(({ anchor }) => anchor).filter((anchor) => anchor.startsWith("#")),
  links: ["links"],
};

/** Quanto tempo a rolagem suave do site continua depois de a pessoa parar */
const SCROLL_TAIL_MS = 1400;
const SCAN_MS = 160;
const LAYOUT_MS = 350;
const RESIZE_MS = 400;
/** Tempo para as colunas da galeria pararem antes de conferir a foto escolhida de novo */
const PHOTO_MS = 900;

/* Tamanho aproximado da etiqueta com o nome do item, em pixels da tela da pessoa */
const NAME_HEIGHT = 34;
const NAME_LETTER = 7.5;
const NAME_EDGES = 42;

const tell = (message: FromPreview) => send(window.parent, message);
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

/** Nestes itens cada foto e cada link é escolhido sozinho, com o próprio contorno */
const isList = (field: EditableField) => field.kind === "photos" || field.kind === "links";

interface Mark {
  elements: HTMLElement[];
  /** Quando há vários contornos, o que leva o nome do item */
  lead: number;
}

const anchorOf = (path: string) =>
  EDITABLE_SECTIONS.find((section) =>
    section.groups.some((group) => group.fields.some((field) => field.path === path)),
  )!.anchor;

const isSame = (a: Selection | null, b: Selection | null) =>
  a?.path === b?.path && a?.index === b?.index;

/** Leva a página até o item escolhido e avisa quando ele não existe nesta largura */
async function reach({ path, index }: Selection): Promise<void> {
  const field = EDITABLE_FIELDS.get(path);
  if (!field) return;
  const anchor = anchorOf(path);
  const find = () => {
    const elements = elementsOf(field);
    return isList(field) && index !== undefined ? elements.slice(index, index + 1) : elements;
  };
  const isInSight = () => {
    const elements = find();
    const visible = visibleElements(field);
    if (!elements.some((element) => visible.includes(element))) return false;
    // Das fotos basta um pedaço: com a galeria fechada, elas passam da tela de propósito
    if (field.kind === "photos") return true;
    const { top, bottom, height } = union(elements.map(outlineOf));
    return height > window.innerHeight || (top >= 0 && bottom <= window.innerHeight);
  };

  // O botão de sair e o mosaico completo só existem com a galeria aberta
  const needsGallery =
    path === "gallery.close" || (field.kind === "photos" && (index === undefined || !isInSight()));
  if (needsGallery) jumpTo(sceneOf(field, anchor, find()));
  if (needsGallery || field.kind !== "photos") {
    setGalleryOpen(needsGallery);
    await nextFrame();
  }

  if (find().length === 0) {
    jumpTo(sceneOf(field, anchor, []));
    tell({ type: "absent", path });
  } else if (!needsGallery && !isInSight()) {
    jumpTo(sceneOf(field, anchor, find()));
  }
}

interface PreviewLayerProps {
  page: PreviewPage;
  state: PreviewState;
}

/** Camada por cima do site: recebe os cliques no lugar dele e desenha os contornos */
export function PreviewLayer({ page, state }: PreviewLayerProps) {
  const { editable, released, selected, hovered, mode, scale, values } = state;
  const anchors = PAGE_ANCHORS[page];
  const glassRef = useRef<HTMLDivElement | null>(null);
  const marks = useRef(new Map<string, HTMLDivElement>());
  const fields = useMemo(() => editable.flatMap((path) => EDITABLE_FIELDS.get(path) ?? []), [editable]);

  // A animação lê sempre o estado mais recente, sem precisar recomeçar
  const live = useRef({ fields, state });
  useLayoutEffect(() => {
    live.current = { fields, state };
  });

  // Primeira passada: ensaia o site inteiro antes de mostrar
  useEffect(() => {
    let mounted = true;
    document.fonts.ready.then(async () => {
      await nextFrame();
      if (!mounted) return;
      rehearse(anchors);
      const { selected: chosen } = live.current.state;
      if (chosen) await reach(chosen);
      if (mounted) tell({ type: "ready" });
    });
    return () => {
      mounted = false;
    };
  }, [anchors]);

  const { path: chosenPath, index: chosenIndex } = selected ?? {};
  useEffect(() => {
    document.documentElement.dataset.editing = chosenPath ?? "";
    if (chosenPath) void reach({ path: chosenPath, index: chosenIndex });
    else setGalleryOpen(false);
  }, [chosenPath, chosenIndex]);

  // Texto maior ou menor muda a altura das seções: as animações medem de novo
  useEffect(() => {
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), LAYOUT_MS);
    return () => window.clearTimeout(timer);
  }, [values]);

  useEffect(() => {
    const glass = glassRef.current;
    if (!glass) return;

    let pointer: { x: number; y: number } | null = null;
    let moved = false;
    let hoveredStack: Element | null = null;
    let marked = new Map<string, Mark>();
    let scannedAt = 0;
    let drivenUntil = 0;
    let scrolled = false;
    let photoCheckAt = 0;
    let looseSelection: Selection | null = null;
    let place: Place | null = null;
    let resizing: number | null = null;
    let frame = 0;

    const selectionOf = ({ field, element }: Spot): Selection => ({
      path: field.path,
      index: elementsOf(field).indexOf(element),
    });

    const spotOf = (point: { x: number; y: number }) =>
      spotNear(point, live.current.fields, live.current.state.scale);

    const hover = () => {
      const spot = pointer && spotOf(pointer);
      const under = pointer && document.elementsFromPoint(pointer.x, pointer.y);
      hoveredStack = under?.map(stackOf).find(Boolean) ?? null;
      glass.style.cursor = spot ? "pointer" : "";
      const next = spot ? selectionOf(spot) : null;
      if (!isSame(next, live.current.state.hovered)) tell({ type: "hover", selection: next });
    };

    /* Quais itens estão à vista: pesa mais, então não acontece a cada quadro */
    const scan = () => {
      const { fields: current, state: now } = live.current;
      const showAll = now.mode === "release" || (now.hints && pointer !== null);
      marked = new Map();
      for (const field of current) {
        const picked = [now.selected, now.hovered].filter((item) => item?.path === field.path);
        if (!showAll && picked.length === 0) continue;
        let elements = visibleElements(field);
        const chosen = picked.flatMap((item) =>
          isList(field) && item?.index !== undefined ? elementsOf(field)[item.index] : [],
        );
        // Escolhendo uma foto ou um link, o contorno é só dele. Para liberar, valem todos juntos
        if (chosen.length > 0 && now.mode === "edit") {
          elements = elements.filter((element) => chosen.includes(element));
        }
        if (elements.length === 0) continue;
        marked.set(field.path, { elements, lead: Math.max(0, elements.indexOf(chosen.at(-1)!)) });
      }
      const inUse = [now.selected, now.hovered].map(
        (item) => item && stackOf(document.querySelector(EDITABLE_FIELDS.get(item.path)!.where)),
      );
      setOpenStacks([hoveredStack, ...inUse]);
    };

    const draw = () => {
      for (const [path, item] of marks.current) {
        const mark = marked.get(path);
        const rects = mark?.elements.map(outlineOf) ?? [];
        const places = item.childElementCount > 1 || rects.length === 0 ? rects : [union(rects)];
        ([...item.children] as HTMLElement[]).forEach((box, index) => {
          const place = places[index];
          box.style.visibility = place ? "visible" : "hidden";
          if (!place) return;
          const { left, top, width, height } = place;
          box.style.transform = `translate(${left}px, ${top}px)`;
          box.style.width = `${width}px`;
          box.style.height = `${height}px`;
          box.toggleAttribute("data-lead", index === mark?.lead);
          // Perto da borda, o nome passa para o lado em que há espaço
          const { scale: reduction } = live.current.state;
          const nameWidth = (NAME_LETTER * (item.dataset.name?.length ?? 0) + NAME_EDGES) / reduction;
          box.toggleAttribute("data-below", top < NAME_HEIGHT / reduction);
          box.toggleAttribute("data-end", left + nameWidth > window.innerWidth);
        });
      }
    };

    /* A galeria aberta nunca para: a foto escolhida é mantida na tela, até a pessoa girar as fotos */
    const holdPhoto = (now: number) => {
      const { selected: chosen } = live.current.state;
      if (chosen?.index === undefined || chosen === looseSelection || now < photoCheckAt) return;
      const field = EDITABLE_FIELDS.get(chosen.path);
      if (field?.kind !== "photos") return;
      photoCheckAt = now + PHOTO_MS;
      const photo = elementsOf(field)[chosen.index];
      if (photo) bringPhoto(photo);
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      holdPhoto(now);
      if (moved || now - scannedAt > SCAN_MS) {
        scannedAt = now;
        moved = false;
        if (pointer) hover();
        scan();
        if (resizing === null) place = whereIs(anchors);
      }
      draw();
      if (scrolled && now < drivenUntil) tell({ type: "scroll", ...whereIs(anchors) });
      scrolled = false;
    };
    frame = requestAnimationFrame(loop);

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      moved = true;
    };
    const onLeave = () => {
      pointer = null;
      hoveredStack = null;
      moved = true;
      if (live.current.state.hovered) tell({ type: "hover", selection: null });
    };
    const onClick = (event: MouseEvent) => {
      const spot = spotOf({ x: event.clientX, y: event.clientY });
      tell({ type: "pick", selection: spot && selectionOf(spot) });
    };
    const onDrive = () => {
      drivenUntil = performance.now() + SCROLL_TAIL_MS;
    };
    const onWheel = (event: WheelEvent) => {
      onDrive();
      // Galeria aberta: a roda do mouse move as fotos, como no site
      const gallery = document.querySelector(OPEN_GALLERY);
      if (!gallery) return;
      event.preventDefault();
      event.stopPropagation();
      looseSelection = live.current.state.selected;
      gallery.dispatchEvent(new WheelEvent("wheel", event));
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") tell({ type: "pick", selection: null });
      else onDrive();
    };
    const onScroll = () => {
      scrolled = true;
    };
    /* Texto novo ou outro tamanho de tela mudam a altura das seções. Depois de o site medir
       tudo de novo, volta para o que a pessoa estava vendo */
    const settle = () => {
      const { selected: chosen } = live.current.state;
      if (place) goBack(anchors, place);
      if (chosen) void reach(chosen);
    };
    const onResize = () => {
      if (resizing === null) requestAnimationFrame(() => ScrollTrigger.refresh());
      else window.clearTimeout(resizing);
      // O próprio site mede de novo 200 ms depois do último ajuste
      resizing = window.setTimeout(() => (resizing = null), RESIZE_MS);
    };

    glass.addEventListener("pointermove", onMove);
    glass.addEventListener("pointerleave", onLeave);
    glass.addEventListener("click", onClick);
    glass.addEventListener("wheel", onWheel, { passive: false });
    glass.addEventListener("touchmove", onDrive, { passive: true });
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    ScrollTrigger.addEventListener("refresh", settle);

    const stopListening = listen<ToPreview>(
      () => window.parent,
      (message) => {
        if (message.type === "state") return;
        drivenUntil = 0;
        if (message.type === "follow") {
          follow(anchors, message);
        } else {
          setGalleryOpen(false);
          visitSection(message.anchor);
        }
        // Se o site medir tudo de novo logo em seguida, é para cá que ele volta
        place = whereIs(anchors);
      },
    );

    return () => {
      cancelAnimationFrame(frame);
      glass.removeEventListener("pointermove", onMove);
      glass.removeEventListener("pointerleave", onLeave);
      glass.removeEventListener("click", onClick);
      glass.removeEventListener("wheel", onWheel);
      glass.removeEventListener("touchmove", onDrive);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ScrollTrigger.removeEventListener("refresh", settle);
      if (resizing !== null) window.clearTimeout(resizing);
      stopListening();
    };
  }, [anchors]);

  return (
    <div
      className="rv-previa"
      lang="pt-BR"
      data-mode={mode}
      style={{ "--rv-previa-px": `${1 / scale}px` } as React.CSSProperties}
    >
      {/* O site desliga o clique em alguns textos; aqui todos precisam ser encontrados */}
      <style>{`${fields.map((field) => field.where).join(",")} { pointer-events: auto !important; }`}</style>
      <div ref={glassRef} className="rv-previa__glass" />
      {fields.map((field) => {
        const isReleased = released.includes(field.path);
        const boxes = isList(field) ? (values[field.path] as unknown[]).length : 1;
        return (
          <div
            key={field.path}
            ref={(item) => {
              if (item) marks.current.set(field.path, item);
              else marks.current.delete(field.path);
            }}
            className="rv-previa__item"
            data-name={field.label}
            data-selected={(mode === "edit" && selected?.path === field.path) || undefined}
            data-hovered={hovered?.path === field.path || undefined}
            data-released={isReleased || undefined}
          >
            {Array.from({ length: boxes }, (_, index) => (
              <div key={index} className="rv-previa__box">
                <span className="rv-previa__name">
                  {mode === "release" ? isReleased ? <LockOpen /> : <Lock /> : null}
                  <span>{field.label}</span>
                </span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
