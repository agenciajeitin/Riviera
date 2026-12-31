"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { onPageReveal } from "@/lib/animations/preloaderReveal";
import "@/styles/landing/hero-cards-carousel.css";

export interface HeroCard {
  id: string;
  eyebrow: string;
  summary: string;
  img: string;
  alt: string;
  href: string;
}

interface HeroCardsCarouselProps {
  cards: HeroCard[];
  label: string;
  /** Cor dos cards: branca (Hero) ou oliva (Serviços) */
  tone?: "light" | "olive";
  /** Alinhamento do card ativo no trilho: centralizado ou alinhado à esquerda */
  align?: "center" | "start";
  onSelect: (event: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}

const AUTOPLAY_MS = 5000;
const SETTLE_MS = 140;
const COPIES = 3;

/*
  Cards do Hero e de Serviços no celular: mesma ideia dos comentários das profissionais.
  O card ativo fica no meio (ou alinhado à esquerda na Hero), com a ponta dos vizinhos aparecendo, em loop.
  O arraste é a rolagem nativa do aparelho; ao parar, volta em silêncio para a cópia do meio.
*/
export function HeroCardsCarousel({
  cards,
  label,
  tone = "light",
  align = "center",
  onSelect,
}: HeroCardsCarouselProps) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const total = cards.length;
  const [active, setActive] = useState(total);

  const goTo = useCallback(
    (index: number, behavior: ScrollBehavior) => {
      const rail = railRef.current;
      const slide = rail?.children[index] as HTMLElement | undefined;
      if (!rail || !slide) return;
      const left =
        align === "start"
          ? slide.offsetLeft - (parseFloat(getComputedStyle(rail).scrollPaddingLeft) || 0)
          : slide.offsetLeft - (rail.clientWidth - slide.offsetWidth) / 2;
      rail.scrollTo({ left, behavior });
    },
    [align]
  );

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let current = total;
    let settle = 0;
    let autoplay = 0;
    let touching = false;
    let visible = false;
    let revealed = false;

    const schedule = () => {
      window.clearTimeout(autoplay);
      if (reduced || touching || !visible || !revealed) return;
      autoplay = window.setTimeout(() => goTo(current + 1, "smooth"), AUTOPLAY_MS);
    };

    const nearest = () => {
      const inset = align === "start" ? parseFloat(getComputedStyle(rail).scrollPaddingLeft) || 0 : 0;
      const targetPos = align === "start" ? rail.scrollLeft + inset : rail.scrollLeft + rail.clientWidth / 2;
      let best = 0;
      let distance = Infinity;
      Array.from(rail.children).forEach((child, index) => {
        const slide = child as HTMLElement;
        const pos = align === "start" ? slide.offsetLeft : slide.offsetLeft + slide.offsetWidth / 2;
        const gap = Math.abs(pos - targetPos);
        if (gap < distance) {
          distance = gap;
          best = index;
        }
      });
      return best;
    };

    const onSettle = () => {
      if (touching) return;
      const middle = total + (current % total);
      if (middle !== current) {
        // Troca de cópia sem nenhuma transição: os cards são iguais, ninguém percebe
        rail.classList.add("is-jumping");
        current = middle;
        setActive(middle);
        goTo(middle, "instant");
        window.requestAnimationFrame(() =>
          window.requestAnimationFrame(() => rail.classList.remove("is-jumping"))
        );
      }
      schedule();
    };

    const onScroll = () => {
      const index = nearest();
      if (index !== current) {
        current = index;
        setActive(index);
      }
      window.clearTimeout(autoplay);
      window.clearTimeout(settle);
      settle = window.setTimeout(onSettle, SETTLE_MS);
    };

    const onTouchStart = () => {
      touching = true;
      window.clearTimeout(autoplay);
    };
    const onTouchEnd = () => {
      touching = false;
      window.clearTimeout(settle);
      settle = window.setTimeout(onSettle, SETTLE_MS);
    };

    rail.addEventListener("scroll", onScroll, { passive: true });
    rail.addEventListener("touchstart", onTouchStart, { passive: true });
    rail.addEventListener("touchend", onTouchEnd, { passive: true });
    rail.addEventListener("touchcancel", onTouchEnd, { passive: true });

    // Recentraliza ao girar o aparelho ou quando o carrossel passa a ser exibido
    const resize = new ResizeObserver(() => goTo(current, "instant"));
    resize.observe(rail);

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(rail);

    const stopWaiting = onPageReveal(() => {
      revealed = true;
      schedule();
    });

    return () => {
      window.clearTimeout(settle);
      window.clearTimeout(autoplay);
      rail.removeEventListener("scroll", onScroll);
      rail.removeEventListener("touchstart", onTouchStart);
      rail.removeEventListener("touchend", onTouchEnd);
      rail.removeEventListener("touchcancel", onTouchEnd);
      resize.disconnect();
      observer.disconnect();
      stopWaiting();
    };
  }, [align, goTo, total]);

  return (
    <div
      ref={railRef}
      className={`rv-hero-cards rv-hero-cards--${tone}${align === "start" ? " rv-hero-cards--start" : ""}`}
      role="group"
      aria-label={label}
    >
      {Array.from({ length: COPIES }, (_, copy) =>
        cards.map((card, index) => {
          const position = copy * total + index;
          const isCopy = copy !== 1;
          return (
            <a
              key={`${card.id}-${copy}`}
              href={card.href}
              className={`rv-hero-cards__card${position === active ? " is-active" : ""}`}
              aria-hidden={isCopy || undefined}
              tabIndex={isCopy ? -1 : undefined}
              onClick={(event) => {
                if (position !== active) {
                  event.preventDefault();
                  goTo(position, "smooth");
                  return;
                }
                onSelect(event, card.href);
              }}
            >
              <span className="home__stack-card__media">
                <img src={card.img} alt={isCopy ? "" : card.alt} className="home__stack-card__img" />
              </span>
              <span className="home__stack-card__body">
                <span className="home__stack-card__eyebrow">{card.eyebrow}</span>
                <span className="home__stack-card__text">{card.summary}</span>
              </span>
            </a>
          );
        })
      )}
    </div>
  );
}
