import type { SiteOverrides } from "@/data/landing/siteContent";

/* ============================================================
   PRÉVIA: CONVERSA COM O PAINEL
   A prévia é o próprio site aberto em um iframe (/painel/previa).
   O painel manda o que a pessoa está escrevendo; a prévia conta em que
   item ela clicou e por onde a página está passando.
   ============================================================ */

/** Endereço final da prévia: a página inicial ou a de links */
export type PreviewPage = "site" | "links";

export interface Selection {
  path: string;
  /** Em títulos, fotos e links: qual deles, na ordem em que aparecem na página */
  index?: number;
}

export interface PreviewState {
  /** O que a página mostra no lugar do que está publicado */
  values: SiteOverrides;
  /** Itens que esta conta pode escolher */
  editable: string[];
  released: string[];
  selected: Selection | null;
  hovered: Selection | null;
  /** "release": o administrador está escolhendo o que a cliente pode alterar */
  mode: "edit" | "release";
  /** Contorna os itens que podem mudar quando o mouse entra na página */
  hints: boolean;
  /** Redução da página na tela: os contornos compensam para não ficarem finos demais */
  scale: number;
}

export type ToPreview =
  | { type: "state"; state: Partial<PreviewState> }
  | { type: "visit"; anchor: string }
  | { type: "follow"; anchor: string; progress: number };

export type FromPreview =
  | { type: "hello" }
  | { type: "ready" }
  | { type: "pick"; selection: Selection | null }
  | { type: "hover"; selection: Selection | null }
  /** A pessoa rolou a página. "current" é a seção que ocupa a tela */
  | { type: "scroll"; anchor: string; progress: number; current: string }
  /** O item escolhido não aparece nesta largura de tela */
  | { type: "absent"; path: string };

export function send(target: Window | null | undefined, message: ToPreview | FromPreview): void {
  target?.postMessage(message, window.location.origin);
}

/** Só escuta a janela esperada, e só se ela for deste mesmo site */
export function listen<Message extends ToPreview | FromPreview>(
  source: () => Window | null | undefined,
  onMessage: (message: Message) => void,
): () => void {
  const handle = (event: MessageEvent) => {
    if (event.origin !== window.location.origin || event.source !== source()) return;
    if (typeof event.data?.type === "string") onMessage(event.data as Message);
  };
  window.addEventListener("message", handle);
  return () => window.removeEventListener("message", handle);
}
