"use client";

import SplitType from "split-type";

export interface TrackedSplit {
  instance: SplitType;
  wrappers: HTMLElement[];
  revert: () => void;
}

export function splitAndWrapLines(
  element: HTMLElement | null,
  wrapperClass: string,
  options: { types?: "lines" | "words" | "chars" | "lines,words" | "lines,chars" | "words,chars"; tagName?: string } = {}
): TrackedSplit | null {
  if (!element) return null;

  const instance = new SplitType(element, {
    types: options.types ?? "lines",
    tagName: options.tagName ?? "span",
  });

  const wrappers: HTMLElement[] = [];
  const lines = instance.lines ?? [];

  lines.forEach((line) => {
    const parent = line.parentNode;
    if (!parent) return;
    const wrapper = document.createElement("div");
    wrapper.className = wrapperClass;
    wrapper.style.overflow = "hidden";
    parent.insertBefore(wrapper, line);
    wrapper.appendChild(line);
    wrappers.push(wrapper);
  });

  return {
    instance,
    wrappers,
    revert: () => {
      wrappers.forEach((wrapper) => {
        const parent = wrapper.parentNode;
        if (!parent) return;
        while (wrapper.firstChild) {
          parent.insertBefore(wrapper.firstChild, wrapper);
        }
        parent.removeChild(wrapper);
      });
      instance.revert();
    },
  };
}

/**
 * Separar um título letra por letra perde o kerning: em "SAY", o Y se afasta do A.
 * Mede o texto corrido e devolve cada letra ao lugar (em em, para valer em qualquer tamanho).
 * Chamar com as fontes já carregadas e antes de o título aparecer.
 */
export function restoreKerning(element: HTMLElement, chars: HTMLElement[] | null): void {
  if (!chars?.length) return;

  const probe = document.createElement("span");
  probe.textContent = element.textContent;
  probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
  element.appendChild(probe);

  const text = probe.firstChild as Text;
  const range = document.createRange();
  const natural: number[] = [];
  for (let i = 0; i < text.length; i++) {
    if (!text.data[i].trim()) continue;
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    natural.push(range.getBoundingClientRect().left);
  }
  probe.remove();

  const current = chars.map((char) => char.getBoundingClientRect().left);
  const fontSize = parseFloat(getComputedStyle(element).fontSize);
  chars.forEach((char, i) => {
    if (i === 0) return;
    const shift = natural[i] - natural[i - 1] - (current[i] - current[i - 1]);
    char.style.marginLeft = `${(shift / fontSize).toFixed(4)}em`;
  });
}

export function wrapNodes(nodes: HTMLElement[], wrapperClass: string): HTMLElement[] {
  const wrappers: HTMLElement[] = [];
  nodes.forEach((node) => {
    const parent = node.parentNode;
    if (!parent) return;
    const wrapper = document.createElement("div");
    wrapper.className = wrapperClass;
    wrapper.style.overflow = "hidden";
    parent.insertBefore(wrapper, node);
    wrapper.appendChild(node);
    wrappers.push(wrapper);
  });
  return wrappers;
}

export function unwrapNodes(wrappers: HTMLElement[]): void {
  wrappers.forEach((wrapper) => {
    const parent = wrapper.parentNode;
    if (!parent) return;
    while (wrapper.firstChild) {
      parent.insertBefore(wrapper.firstChild, wrapper);
    }
    parent.removeChild(wrapper);
  });
}
