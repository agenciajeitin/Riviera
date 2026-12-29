"use client";

import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let lenisInstance: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;

export function initLenis(): Lenis {
  gsap.registerPlugin(ScrollTrigger);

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

export function scrollToSection(sectionId: string): void {
  if (sectionId === "top") {
    if (lenisInstance) {
      lenisInstance.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return;
  }

  const target = document.getElementById(sectionId);
  if (!target) return;

  if (sectionId === "resultAndBenefit") {
    const allTriggers = ScrollTrigger.getAll();
    const yOffset = -2;
    const targetTop = target.getBoundingClientRect().top + window.scrollY + yOffset;
    if (lenisInstance) {
      lenisInstance.scrollTo(targetTop, { duration: 1.1 });
    } else {
      allTriggers.forEach((t) => t.disable(false));
      window.scrollTo({ top: targetTop, behavior: "smooth" });
      window.setTimeout(() => {
        allTriggers.forEach((t) => t.enable(false));
      }, 1000);
    }
    return;
  }

  if (lenisInstance) {
    lenisInstance.scrollTo(target, { duration: 1.1 });
  } else {
    target.scrollIntoView({ behavior: "smooth" });
  }
}
