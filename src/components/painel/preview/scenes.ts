import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EDITABLE_SECTIONS, EditableField, sectionFields } from "@/data/painel/editableFields";
import { scrollToImmediate } from "@/lib/scroll/lenis";
import { elementsOf, outlineOf, union } from "./spots";

/* ============================================================
   PRÉVIA: IR ATÉ UM ITEM
   Várias seções do site ficam presas à tela e se montam com a rolagem.
   Aqui a página vai direto ao ponto em que o item já está inteiro.
   ============================================================ */

/* Respiro embaixo da barra do menu */
const TOP_SPACE = 96;

const pageTop = (element: Element) => element.getBoundingClientRect().top + window.scrollY;

/** Página à parte não tem âncora: a seção é a página toda */
const sectionElement = (anchor: string) =>
  anchor.startsWith("#") ? document.querySelector<HTMLElement>(anchor) : document.body;

function isPinned(element: HTMLElement): boolean {
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    if (getComputedStyle(node).position === "sticky") return true;
  }
  return false;
}

/** Leva ao fim as animações em andamento. As paradas esperam a vez e as que se repetem não têm fim */
function finishAnimations(): void {
  ScrollTrigger.update();
  for (const animation of gsap.globalTimeline.getChildren(false, true, true)) {
    if (!animation.paused() && animation.repeat() !== -1) animation.progress(1);
  }
}

export function jumpTo(top: number): void {
  scrollToImmediate(Math.max(0, Math.round(top)));
  finishAnimations();
}

/** Rolagem em que o item aparece inteiro */
export function sceneOf(field: EditableField, anchor: string, elements: HTMLElement[]): number {
  const section = sectionElement(anchor);
  if (!section) return 0;
  const start = pageTop(section);
  if (elements.length === 0) return start;

  if (isPinned(elements[0])) {
    return start + (field.at ?? 0) * Math.max(0, section.offsetHeight - window.innerHeight);
  }
  const { top, bottom, height } = union(elements.map(outlineOf));
  // Cabe na primeira tela da seção: ela aparece desde o começo
  if (bottom + window.scrollY - start < window.innerHeight - TOP_SPACE / 2) return start;
  const middle = (window.innerHeight - height) / 2;
  return top + window.scrollY - Math.max(TOP_SPACE, middle);
}

export function visitSection(anchor: string): void {
  const section = EDITABLE_SECTIONS.find((item) => item.anchor === anchor);
  if (!section) return;
  const [field] = sectionFields(section);
  jumpTo(sceneOf(field, anchor, elementsOf(field)));
}

/** Passa por todas as cenas uma vez: assim nada mais aparece "se montando" depois */
export function rehearse(anchors: string[]): void {
  ScrollTrigger.refresh();
  const stops = EDITABLE_SECTIONS.filter((section) => anchors.includes(section.anchor)).flatMap(
    (section) =>
      sectionFields(section).map((field) => sceneOf(field, section.anchor, elementsOf(field))),
  );
  for (const top of [...new Set(stops)].sort((a, b) => a - b)) jumpTo(top);
  jumpTo(0);
}

/* ---------- Andar junto com a outra tela ---------- */

export interface Place {
  anchor: string;
  /** Quanto da seção já passou, de 0 a 1 */
  progress: number;
  /** A seção que ocupa a maior parte da tela */
  current: string;
}

/** Começo de cada seção, e o fim da última */
function stretches(anchors: string[]): { anchor: string; from: number; to: number }[] {
  const end = document.documentElement.scrollHeight - window.innerHeight;
  const starts = anchors.map((anchor) => {
    const section = sectionElement(anchor);
    return section ? pageTop(section) : 0;
  });
  return anchors.map((anchor, index) => ({
    anchor,
    from: starts[index],
    to: Math.max(starts[index] + 1, starts[index + 1] ?? end),
  }));
}

export function whereIs(anchors: string[]): Place {
  const parts = stretches(anchors);
  const at = (y: number) => parts.findLast((part) => part.from <= y + 1) ?? parts[0];
  const part = at(window.scrollY);
  const progress = (window.scrollY - part.from) / (part.to - part.from);
  return {
    anchor: part.anchor,
    progress: Math.min(1, Math.max(0, progress)),
    current: at(window.scrollY + window.innerHeight * 0.4).anchor,
  };
}

function topOf(anchors: string[], { anchor, progress }: Omit<Place, "current">): number {
  const part = stretches(anchors).find((item) => item.anchor === anchor);
  return part ? part.from + progress * (part.to - part.from) : window.scrollY;
}

/** Acompanha a rolagem da outra tela, com as animações do site */
export function follow(anchors: string[], place: Omit<Place, "current">): void {
  scrollToImmediate(topOf(anchors, place));
}

/** Depois de o site medir tudo de novo, volta direto para onde a página estava */
export function goBack(anchors: string[], place: Place): void {
  // Ao medir, o GSAP acerta as animações ligadas à rolagem sem avisar o site, e parte delas
  // só se desenha com esse aviso: ir ao começo e voltar refaz o desenho
  for (const { animation, vars } of ScrollTrigger.getAll()) {
    if (!animation || !vars.scrub) continue;
    const progress = animation.progress();
    animation.progress(0).progress(progress);
  }
  jumpTo(topOf(anchors, place));
}

/* ---------- Partes do site que só mostram tudo quando abertas ---------- */

const GALLERY_TOGGLE = ".rv-gallery__toggle";
export const OPEN_GALLERY = ".rv-gallery__stage[data-open]";

export function setGalleryOpen(open: boolean): void {
  if (Boolean(document.querySelector(OPEN_GALLERY)) === open) return;
  document.querySelector<HTMLElement>(GALLERY_TOGGLE)?.click();
  finishAnimations();
}

/* Folga entre a foto escolhida e a borda da tela */
const PHOTO_MARGIN = 28;

/** Quanto falta para caber: positivo quando passa do fim da tela, negativo quando passa do começo */
function overflow(start: number, end: number, size: number): number {
  if (end > size - PHOTO_MARGIN) return end - size + PHOTO_MARGIN;
  return Math.min(0, start - PHOTO_MARGIN);
}

/** Com a galeria aberta, traz a foto para dentro da tela girando as colunas, como a roda do mouse faz */
export function bringPhoto(photo: HTMLElement): void {
  const gallery = document.querySelector(OPEN_GALLERY);
  const column = photo.closest<HTMLElement>("[data-col]");
  if (!gallery || !column) return;
  const { left, right, top, bottom } = photo.getBoundingClientRect();
  const deltaX = overflow(left, right, window.innerWidth);
  const down = overflow(top, bottom, window.innerHeight);
  if (deltaX === 0 && down === 0) return;
  // As colunas vizinhas andam em sentidos opostos
  const deltaY = Number(column.dataset.col) % 2 === 0 ? down : -down;
  gallery.dispatchEvent(new WheelEvent("wheel", { deltaX, deltaY, cancelable: true }));
}

const STACKS = ".home__stack, .rv-services-stack";

export const stackOf = (element: Element | null | undefined) => element?.closest(STACKS) ?? null;

/** Abre as pilhas de cards que têm um item escolhido ou o mouse por cima, e fecha as outras */
export function setOpenStacks(open: (Element | null)[]): void {
  for (const stack of document.querySelectorAll(STACKS)) {
    stack.classList.toggle("is-expanded", open.includes(stack));
  }
}
