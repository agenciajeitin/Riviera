import type { EditableField } from "@/data/painel/editableFields";

/* ============================================================
   PRÉVIA: ONDE CADA ITEM ESTÁ NA TELA
   No site, seções passam por cima de seções e cards se empilham. Por isso
   a posição não basta: é preciso saber o que está por cima em cada ponto.
   ============================================================ */

/** A camada da própria prévia, que não faz parte do site */
const LAYER = ".rv-previa";

export interface Spot {
  field: EditableField;
  element: HTMLElement;
}

/** Elementos do item. Os que o CSS esconde nesta largura não contam */
export function elementsOf(field: EditableField): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(field.where)].filter(
    (element) => element.getClientRects().length > 0,
  );
}

/** Contorno do item. Em texto, só o que está escrito, sem a sobra da linha */
export function outlineOf(element: HTMLElement): DOMRect {
  if (!element.textContent?.trim() || element.matches("a, button")) {
    return element.getBoundingClientRect();
  }
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
}

export function union(rects: DOMRect[]): DOMRect {
  const left = Math.min(...rects.map((rect) => rect.left));
  const top = Math.min(...rects.map((rect) => rect.top));
  const right = Math.max(...rects.map((rect) => rect.right));
  const bottom = Math.max(...rects.map((rect) => rect.bottom));
  return new DOMRect(left, top, right - left, bottom - top);
}

function opacityOf(element: Element): number {
  let opacity = 1;
  for (let node: Element | null = element; node; node = node.parentElement) {
    opacity *= Number(getComputedStyle(node).opacity);
  }
  return opacity;
}

/** Fundo fechado: o que está embaixo não aparece. Cor com transparência vem como "rgba" */
const isSolid = (element: Element) =>
  getComputedStyle(element).backgroundColor.startsWith("rgb(") && opacityOf(element) > 0.9;

/** O item que a pessoa vê neste ponto, se houver um */
function spotAt(x: number, y: number, fields: EditableField[]): Spot | null {
  const anyItem = fields.map((field) => field.where).join(",");
  if (!anyItem) return null;
  for (const node of document.elementsFromPoint(x, y)) {
    if (node.closest(LAYER)) continue;
    const element = node.closest<HTMLElement>(anyItem);
    if (element && opacityOf(node) > 0.4) {
      return { field: fields.find((field) => element.matches(field.where))!, element };
    }
    if (isSolid(node)) return null;
  }
  return null;
}

/* Em pixels da tela da pessoa: cobre o vão entre duas linhas e um texto pequeno */
const MARGINS = [0, -6, 6, -11, 11];

/** O item no ponto do mouse. Com a página reduzida, passar bem perto já vale */
export function spotNear(
  { x, y }: { x: number; y: number },
  fields: EditableField[],
  scale: number,
): Spot | null {
  for (const margin of MARGINS) {
    const spot = spotAt(x, y + margin / scale, fields);
    if (spot) return spot;
  }
  return null;
}

/* Um texto por cima da foto cobre o meio dela, mas não os cantos */
const SAMPLES = [
  [0.5, 0.5],
  [0.2, 0.25],
  [0.8, 0.25],
  [0.2, 0.75],
  [0.8, 0.75],
];

/** Elementos do item que estão à vista agora */
export function visibleElements(field: EditableField): HTMLElement[] {
  return elementsOf(field).filter((element) => {
    const { left, top, width, height } = outlineOf(element);
    if (top > window.innerHeight || left > window.innerWidth) return false;
    if (top + height < 0 || left + width < 0) return false;
    const seen = SAMPLES.filter(
      ([x, y]) => spotAt(left + width * x, top + height * y, [field])?.element === element,
    );
    return seen.length >= (field.kind === "photos" ? 1 : 2);
  });
}
