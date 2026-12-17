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
