/* Avisa o Hero (vídeo e textos) que o preloader começou a revelar a página */

let revealed = false;
const listeners = new Set<() => void>();

export function hasPreloaderRevealed(): boolean {
  return revealed;
}

export function revealPage(): void {
  if (revealed) return;
  revealed = true;
  listeners.forEach((listener) => listener());
  listeners.clear();
}

/** Roda na revelação, ou na hora se ela já aconteceu. Retorna a função de limpeza. */
export function onPageReveal(listener: () => void): () => void {
  if (revealed) {
    listener();
    return () => {};
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
