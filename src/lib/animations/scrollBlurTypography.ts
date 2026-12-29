"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";

export type ScrollBlurEffectVariant =
  | "effect-1"
  | "effect-2"
  | "effect-3"
  | "effect-4";

export interface ScrollBlurOptions {
  /** Which of the 4 Codrops ScrollBlurTypography presets to run. Defaults to "effect-1". */
  effect?: ScrollBlurEffectVariant;
  /** Custom ScrollTrigger trigger element. Defaults to the text element itself. */
  trigger?: Element | string | null;
  /** ScrollTrigger start position. Defaults to "top bottom-=15%". */
  start?: string;
  /** ScrollTrigger end position. Defaults to "bottom center+=15%". */
  end?: string;
  /** Scrub progress with scroll (true or smoothing seconds). Defaults to true. */
  scrub?: boolean | number;
  /** Optional custom stagger override. */
  stagger?: number;
  /** Optional initial blur radius in px (overrides preset default). */
  blurAmount?: number;
  /** Optional starting opacity (useful on light backgrounds where brightness() alone stays dark). */
  opacityFrom?: number;
  /** Wait for document.fonts.ready before splitting text. Defaults to true. */
  waitForFonts?: boolean;
}

const DEFAULT_START = "top bottom-=15%";
const DEFAULT_END = "bottom center+=15%";

function debounce<T extends (...args: never[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timerId: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timerId !== null) clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = null;
      fn(...args);
    }, delay);
  };
}

class TextSplitter {
  private readonly textElement: HTMLElement;
  private readonly onResize: (() => void) | null;
  private readonly splitTypes: ("lines" | "words" | "chars")[];
  private splitInstance: SplitType;
  private resizeObserver: ResizeObserver | null = null;
  private previousContainerWidth: number | null = null;

  constructor(
    textElement: HTMLElement,
    options: {
      resizeCallback?: () => void;
      splitTypeTypes?: ("lines" | "words" | "chars")[];
    } = {}
  ) {
    this.textElement = textElement;
    this.onResize =
      typeof options.resizeCallback === "function"
        ? options.resizeCallback
        : null;
    this.splitTypes = options.splitTypeTypes ?? ["words", "chars"];

    this.splitInstance = new SplitType(this.textElement, {
      types: this.splitTypes,
    });

    if (this.onResize && typeof ResizeObserver !== "undefined") {
      this.initResizeObserver();
    }
  }

  private initResizeObserver(): void {
    const handleResize = debounce((entries: ResizeObserverEntry[]) => {
      const entry = entries[0];
      if (!entry) return;
      const width = Math.floor(entry.contentRect.width);
      if (
        this.previousContainerWidth !== null &&
        this.previousContainerWidth !== width
      ) {
        this.splitInstance.split({ types: this.splitTypes });
        this.onResize?.();
      }
      this.previousContainerWidth = width;
    }, 100);

    this.resizeObserver = new ResizeObserver(handleResize);
    this.resizeObserver.observe(this.textElement);
  }

  getLines(): HTMLElement[] {
    return this.splitInstance.lines ?? [];
  }

  getWords(): HTMLElement[] {
    return this.splitInstance.words ?? [];
  }

  getChars(): HTMLElement[] {
    return this.splitInstance.chars ?? [];
  }

  destroy(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.splitInstance.revert();
  }
}

/**
 * Port of Codrops ScrollBlurTypography (effect-1 to effect-4).
 * Uses GSAP ScrollTrigger + SplitType with ResizeObserver re-splitting
 * and complete cleanup safe for React StrictMode.
 */
export class BlurScrollEffect {
  private readonly textElement: HTMLElement;
  private readonly options: Required<
    Pick<ScrollBlurOptions, "effect" | "start" | "end" | "scrub">
  > &
    Pick<
      ScrollBlurOptions,
      "trigger" | "stagger" | "blurAmount" | "opacityFrom"
    >;
  private splitter: TextSplitter | null = null;
  private tween: gsap.core.Tween | null = null;

  constructor(textElement: HTMLElement, options: ScrollBlurOptions = {}) {
    if (!textElement || !(textElement instanceof HTMLElement)) {
      throw new Error("Invalid text element provided to BlurScrollEffect.");
    }

    this.textElement = textElement;
    this.options = {
      effect: options.effect ?? "effect-1",
      start: options.start ?? DEFAULT_START,
      end: options.end ?? DEFAULT_END,
      scrub: options.scrub ?? true,
      trigger: options.trigger,
      stagger: options.stagger,
      blurAmount: options.blurAmount,
      opacityFrom: options.opacityFrom,
    };

    gsap.registerPlugin(ScrollTrigger);
    this.initializeEffect();
  }

  private initializeEffect(): void {
    const splitTypeTypes: ("words" | "chars")[] =
      this.options.effect === "effect-4" ? ["words"] : ["words", "chars"];

    this.textElement.classList.add(
      "scroll-blur-text",
      `scroll-blur-text--${this.options.effect}`
    );

    this.splitter = new TextSplitter(this.textElement, {
      resizeCallback: () => this.scroll(),
      splitTypeTypes,
    });

    this.scroll();
  }

  private killTween(): void {
    if (this.tween) {
      this.tween.scrollTrigger?.kill();
      this.tween.kill();
      this.tween = null;
    }
  }

  private scroll(): void {
    if (!this.splitter) return;
    this.killTween();

    const triggerEl = this.options.trigger ?? this.textElement;
    const scrollTrigger: ScrollTrigger.Vars = {
      trigger: triggerEl,
      start: this.options.start,
      end: this.options.end,
      scrub: this.options.scrub,
    };

    const { effect, stagger, blurAmount, opacityFrom } = this.options;

    if (effect === "effect-1") {
      const chars = this.splitter.getChars();
      if (!chars.length) return;
      const blur = blurAmount ?? 10;
      const useOpacity = typeof opacityFrom === "number";
      const fromVars: gsap.TweenVars = useOpacity
        ? {
            filter: `blur(${blur}px)`,
            opacity: opacityFrom,
            willChange: "filter, opacity",
          }
        : {
            filter: `blur(${blur}px) brightness(0%)`,
            willChange: "filter",
          };
      const toVars: gsap.TweenVars = useOpacity
        ? {
            ease: "none",
            filter: "blur(0px)",
            opacity: 1,
            stagger: stagger ?? 0.05,
            scrollTrigger,
          }
        : {
            ease: "none",
            filter: "blur(0px) brightness(100%)",
            stagger: stagger ?? 0.05,
            scrollTrigger,
          };
      this.tween = gsap.fromTo(chars, fromVars, toVars);
      return;
    }

    if (effect === "effect-2") {
      const chars = this.splitter.getChars();
      if (!chars.length) return;
      const blur = blurAmount ?? 10;
      const fromVars: gsap.TweenVars = {
        filter: `blur(${blur}px) brightness(30%)`,
        willChange: "filter",
      };
      const toVars: gsap.TweenVars = {
        ease: "none",
        filter: "blur(0px) brightness(100%)",
        stagger: stagger ?? 0.05,
        scrollTrigger,
      };
      if (typeof opacityFrom === "number") {
        fromVars.opacity = opacityFrom;
        toVars.opacity = 1;
      }
      this.tween = gsap.fromTo(chars, fromVars, toVars);
      return;
    }

    if (effect === "effect-3") {
      const chars = this.splitter.getChars();
      if (!chars.length) return;
      const blur = blurAmount ?? 10;
      const fromVars: gsap.TweenVars = {
        scaleY: 0.1,
        scaleX: 1.8,
        filter: `blur(${blur}px) brightness(50%)`,
        willChange: "filter, transform",
      };
      const toVars: gsap.TweenVars = {
        ease: "none",
        scaleY: 1,
        scaleX: 1,
        filter: "blur(0px) brightness(100%)",
        stagger: stagger ?? 0.05,
        scrollTrigger,
      };
      if (typeof opacityFrom === "number") {
        fromVars.opacity = opacityFrom;
        toVars.opacity = 1;
      }
      this.tween = gsap.fromTo(chars, fromVars, toVars);
      return;
    }

    // effect-4
    const words = this.splitter.getWords();
    if (!words.length) return;
    const blur = blurAmount ?? 8;
    this.tween = gsap.fromTo(
      words,
      {
        opacity: opacityFrom ?? 0,
        skewX: -20,
        willChange: "filter, transform",
        filter: `blur(${blur}px)`,
      },
      {
        ease: "sine",
        opacity: 1,
        skewX: 0,
        filter: "blur(0px)",
        stagger: stagger ?? 0.04,
        scrollTrigger,
      }
    );
  }

  destroy(): void {
    this.killTween();
    this.splitter?.destroy();
    this.splitter = null;
    this.textElement.classList.remove(
      "scroll-blur-text",
      `scroll-blur-text--${this.options.effect}`
    );
  }
}

/**
 * Initializes a Codrops ScrollBlurTypography effect on a single element
 * and returns a cleanup function.
 */
export function initScrollBlurEffect(
  element: HTMLElement | null,
  options: ScrollBlurOptions = {}
): () => void {
  if (!element || typeof window === "undefined") {
    return () => {};
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (prefersReducedMotion) {
    return () => {};
  }

  let cancelled = false;
  let instance: BlurScrollEffect | null = null;

  const setup = () => {
    if (cancelled) return;
    instance = new BlurScrollEffect(element, options);
  };

  if (options.waitForFonts !== false && document.fonts?.ready) {
    document.fonts.ready.then(setup);
  } else {
    setup();
  }

  return () => {
    cancelled = true;
    instance?.destroy();
    instance = null;
  };
}

/**
 * Scans a container for elements with:
 * - `data-blur-effect="effect-1" | "effect-2" | "effect-3" | "effect-4"`
 * - or Codrops' original attributes: `data-effect-1`, `data-effect-2`, `data-effect-3`, `data-effect-4`
 * and returns a single cleanup function.
 */
export function initScrollBlurTypographyIn(
  root: Document | HTMLElement = document
): () => void {
  if (typeof window === "undefined") return () => {};

  const cleanups: Array<() => void> = [];
  const seen = new Set<HTMLElement>();

  const register = (el: HTMLElement, effect: ScrollBlurEffectVariant) => {
    if (seen.has(el)) return;
    seen.add(el);
    cleanups.push(initScrollBlurEffect(el, { effect }));
  };

  const variants: ScrollBlurEffectVariant[] = [
    "effect-1",
    "effect-2",
    "effect-3",
    "effect-4",
  ];

  variants.forEach((variant) => {
    root
      .querySelectorAll<HTMLElement>(
        `[data-blur-effect="${variant}"], [data-${variant}]`
      )
      .forEach((el) => register(el, variant));
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
