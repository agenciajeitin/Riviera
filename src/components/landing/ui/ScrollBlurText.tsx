"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  initScrollBlurEffect,
  type ScrollBlurEffectVariant,
} from "@/lib/animations/scrollBlurTypography";

type ScrollBlurTag =
  | "div"
  | "p"
  | "span"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "blockquote";

export interface ScrollBlurTextProps {
  /** HTML element tag to render. Defaults to "div". */
  as?: ScrollBlurTag;
  /** Codrops ScrollBlurTypography preset ("effect-1" | "effect-2" | "effect-3" | "effect-4"). */
  effect?: ScrollBlurEffectVariant;
  /** ScrollTrigger start position. Defaults to "top bottom-=15%". */
  start?: string;
  /** ScrollTrigger end position. Defaults to "bottom center+=15%". */
  end?: string;
  /** Scrub progress with scroll (true or smoothing seconds). Defaults to true. */
  scrub?: boolean | number;
  /** Optional custom stagger override. */
  stagger?: number;
  /** Optional initial blur radius in px. */
  blurAmount?: number;
  /** Optional starting opacity (useful on light backgrounds). */
  opacityFrom?: number;
  id?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export default function ScrollBlurText({
  as = "div",
  effect = "effect-1",
  start,
  end,
  scrub = true,
  stagger,
  blurAmount,
  opacityFrom,
  id,
  className,
  style,
  children,
}: ScrollBlurTextProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    return initScrollBlurEffect(el, {
      effect,
      start,
      end,
      scrub,
      stagger,
      blurAmount,
      opacityFrom,
    });
  }, [effect, start, end, scrub, stagger, blurAmount, opacityFrom]);

  const Tag = as;

  return (
    <Tag
      ref={ref as never}
      id={id}
      className={className}
      style={style}
    >
      {children}
    </Tag>
  );
}
