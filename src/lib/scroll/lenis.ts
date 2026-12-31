"use client";

import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let lenisInstance: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function initLenis(): Lenis | null {
  gsap.registerPlugin(ScrollTrigger);

  if (prefersReducedMotion()) {
    return null;
  }

  if (lenisInstance) {
    return lenisInstance;
  }

  const lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.88,
    touchMultiplier: 1.5,
    gestureOrientation: "vertical",
    prevent: (node) =>
      node.id === "modal" ||
      node.hasAttribute("data-lenis-prevent") ||
      Boolean(node.closest("[data-lenis-prevent]")),
  });

  lenis.on("scroll", ScrollTrigger.update);

  const onTick = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  lenisInstance = lenis;
  tickerCallback = onTick;

  return lenis;
}

export function destroyLenis(): void {
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}

export function stopLenis(): void {
  lenisInstance?.stop();
}

export function startLenis(): void {
  lenisInstance?.start();
}

export function scrollToImmediate(top: number): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(top, { immediate: true, force: true });
    ScrollTrigger.update();
    return;
  }
  window.scrollTo({ top, behavior: "auto" });
}

/** Rolagem curta e suave até uma posição exata (encaixe de seção) */
export function scrollToOffset(top: number, duration = 0.7): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(top, { duration });
    return;
  }
  window.scrollTo({ top, behavior: "auto" });
}

export function scrollToSection(sectionId: string): void {
  const reduced = prefersReducedMotion();
  const nativeBehavior: ScrollBehavior = reduced ? "auto" : "smooth";

  if (sectionId === "top") {
    if (lenisInstance && !reduced) {
      lenisInstance.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: nativeBehavior });
    }
    return;
  }

  const target = document.getElementById(sectionId);
  if (!target) return;

  if (lenisInstance && !reduced) {
    lenisInstance.scrollTo(target, { duration: 1.1 });
  } else {
    target.scrollIntoView({ behavior: nativeBehavior });
  }
}
