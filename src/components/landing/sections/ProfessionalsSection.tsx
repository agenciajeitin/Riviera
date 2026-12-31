"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Instagram,
  Star,
} from "lucide-react";
import {
  RIVIERA_SPECIALISTS,
  TEAM_GROUP_CUTOUT,
  TEAM_GROUP_PHOTO,
  TeamFreshaReview,
  TeamSpecialist,
} from "@/data/landing/rivieraTeam";
import { scrollToOffset } from "@/lib/scroll/lenis";
import { useSiteContent } from "../SiteContentProvider";
import "@/styles/landing/professionals.css";

interface FreshaReviewContentProps {
  review: TeamFreshaReview;
}

/* Estrutura igual à do comentário no Fresha: avatar, nome + estrelas, texto (máx. 2 linhas), data · serviço */
function FreshaReviewContent({ review }: FreshaReviewContentProps) {
  const initials = review.author
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <>
      <div className="rv-team-review__head">
        <span className="rv-team-review__avatar" aria-hidden="true">
          {initials}
        </span>
        <div className="rv-team-review__who">
          <span className="rv-team-review__author">{review.author}</span>
          <span className="rv-team-review__stars" aria-label={`${review.rating} out of 5 stars`}>
            {Array.from({ length: review.rating }).map((_, idx) => (
              <Star key={idx} size={11} fill="currentColor" strokeWidth={0} aria-hidden="true" />
            ))}
          </span>
        </div>
      </div>
      <p className="rv-team-review__quote">{review.quote}</p>
      <p className="rv-team-review__meta">
        {review.timeAgo} · {review.treatment}
      </p>
    </>
  );
}

/** Tempo total de cada comentário: a barra espera o card deslizar e depois enche */
const REVIEW_AUTOPLAY_MS = 6000;
const REVIEW_PROGRESS_DELAY_MS = 600;
const SWIPE_SLOP_PX = 6;
const REVIEW_LOOP_COPIES = 5;
const REVIEW_LOOP_MIDDLE = 2;

interface SpecialistCardProps {
  specialist: TeamSpecialist;
  isActive: boolean;
}

function SpecialistCard({ specialist, isActive }: SpecialistCardProps) {
  const totalReviews = specialist.reviews.length;
  // Carrossel infinito: a faixa repete os comentários em cópias e, ao terminar
  // cada deslize, volta em silêncio para a cópia do meio (sem o usuário perceber).
  const loopBase = totalReviews * REVIEW_LOOP_MIDDLE;
  const maxLoopPos = totalReviews * REVIEW_LOOP_COPIES - 2;
  const minLoopPos = 1;
  const [reviewPos, setReviewPos] = useState(loopBase);
  const [reviewJumping, setReviewJumping] = useState(false);
  const [reviewsPaused, setReviewsPaused] = useState(false);
  const swipeStartX = useRef<number | null>(null);
  const swiped = useRef(false);
  const reviewIndex = ((reviewPos % totalReviews) + totalReviews) % totalReviews;
  const loopedReviews = Array.from({ length: REVIEW_LOOP_COPIES }).flatMap((_, copy) =>
    specialist.reviews.map((review) => ({ review, copy })),
  );

  const handlePrevReview = () => {
    setReviewJumping(false);
    setReviewPos((prev) => Math.max(minLoopPos, prev - 1));
  };

  const handleNextReview = () => {
    setReviewJumping(false);
    setReviewPos((prev) => Math.min(maxLoopPos, prev + 1));
  };

  const handleTrackTransitionEnd = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== "transform") return;
    if (reviewPos >= loopBase && reviewPos < loopBase + totalReviews) return;
    setReviewJumping(true);
    setReviewPos(loopBase + reviewIndex);
  };

  // Fallback de segurança caso o navegador pule transitionend (aba em segundo plano / fora da tela)
  useEffect(() => {
    if (reviewPos >= loopBase && reviewPos < loopBase + totalReviews) return;
    const fallback = window.setTimeout(() => {
      setReviewJumping(true);
      setReviewPos(loopBase + reviewIndex);
    }, 820);
    return () => window.clearTimeout(fallback);
  }, [reviewPos, loopBase, totalReviews, reviewIndex]);

  // Depois do salto silencioso, reativa a transição no frame seguinte
  useEffect(() => {
    if (!reviewJumping) return;
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setReviewJumping(false));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [reviewJumping]);

  // A barra de progresso comanda a troca: quando ela enche, passa para o próximo.
  // Assim as duas ficam sempre juntas, inclusive ao pausar e retomar no hover.
  const handleProgressEnd = () => {
    if (!isActive || reviewsPaused || totalReviews < 2) return;
    handleNextReview();
  };

  const handleSwipeStart = (event: React.PointerEvent<HTMLDivElement>) => {
    swipeStartX.current = event.clientX;
    swiped.current = false;
  };

  // Só vira arraste depois de alguns pixels, para o clique nos cards laterais continuar valendo
  const handleSwipeMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null || swiped.current) return;
    if (event.buttons === 0) {
      swipeStartX.current = null;
      return;
    }
    if (Math.abs(event.clientX - swipeStartX.current) < SWIPE_SLOP_PX) return;
    swiped.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleSwipeEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null) return;
    const deltaX = event.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(deltaX) < 40) return;
    if (deltaX < 0) handleNextReview();
    else handlePrevReview();
  };

  // O clique que o navegador dispara ao soltar um arraste não pode trocar o card de novo
  const handleSwipeClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!swiped.current) return;
    swiped.current = false;
    event.stopPropagation();
  };

  return (
    <article className="rv-team-card" aria-label={specialist.name}>
      {/* 1. Banner de foto grande arredondado dentro da moldura branca (Print 2) */}
      <div
        className="rv-team-card__hero"
        style={{ backgroundColor: specialist.heroBg }}
      >
        <div className="rv-team-card__hero-portrait">
          <img
            src={specialist.photo}
            alt={specialist.name}
            className="rv-team-card__hero-img"
            style={{ objectPosition: specialist.photoPosition ?? "50% 14%" }}
          />
        </div>
        <div className="rv-team-card__hero-scrim" aria-hidden="true" />

        <div className="rv-team-card__hero-overlay">
          <div className="rv-team-card__identity">
            <h3 className="rv-team-card__name">{specialist.name}</h3>
            <p className="rv-team-card__role">{specialist.role}</p>

            <div className="rv-team-card__actions">
              <a
                href={specialist.freshaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rv-team-card__book-btn"
              >
                <span>Book on Fresha</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>

              <a
                href={specialist.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rv-team-card__icon-btn"
                aria-label="Riviera Beauty on Instagram"
                title="Instagram"
              >
                <Instagram size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Frase de destaque + etiquetas curtas */}
      <div className="rv-team-card__about">
        <p className="rv-team-card__headline">{specialist.headline}</p>
        <ul className="rv-team-card__tags">
          {specialist.tags.map((tag) => (
            <li key={tag} className="rv-team-card__tag">
              {tag}
            </li>
          ))}
        </ul>
      </div>

      {/* 3. Faixa inferior de comentários do Fresha (2 cards + 2 bolinhas empilhadas na direita — Print 2) */}
      <div className="rv-team-card__reviews">
        <div
          className={`rv-team-card__reviews-stage${!isActive || reviewsPaused ? " is-paused" : ""}`}
          style={
            {
              "--rv-team-review-ms": `${REVIEW_AUTOPLAY_MS - REVIEW_PROGRESS_DELAY_MS}ms`,
              "--rv-team-review-delay": `${REVIEW_PROGRESS_DELAY_MS}ms`,
            } as React.CSSProperties
          }
          onMouseEnter={() => setReviewsPaused(true)}
          onMouseLeave={() => setReviewsPaused(false)}
          onFocus={() => setReviewsPaused(true)}
          onBlur={() => setReviewsPaused(false)}
        >
          {/* Faixa horizontal: ponta do anterior · comentário ativo · ponta do próximo */}
          <div
            className="rv-team-card__reviews-viewport"
            onPointerDown={handleSwipeStart}
            onPointerMove={handleSwipeMove}
            onPointerUp={handleSwipeEnd}
            onClickCapture={handleSwipeClick}
            onPointerCancel={() => (swipeStartX.current = null)}
          >
            <div
              className={`rv-team-card__reviews-track${reviewJumping ? " is-jumping" : ""}`}
              style={{ "--rv-team-review-i": reviewPos } as React.CSSProperties}
              onTransitionEnd={handleTrackTransitionEnd}
            >
              {loopedReviews.map(({ review, copy }, pos) => {
                const isActive = pos === reviewPos;
                return (
                  <div
                    key={`${review.id}-${copy}`}
                    className={`rv-team-card__review-slide${isActive ? " is-active" : ""}`}
                    aria-hidden={!isActive}
                    onClick={
                      isActive
                        ? undefined
                        : () => {
                            setReviewJumping(false);
                            setReviewPos(pos);
                          }
                    }
                  >
                    <FreshaReviewContent review={review} />
                  </div>
                );
              })}
            </div>
            <span
              key={`progress-${reviewIndex}`}
              className="rv-team-review-progress"
              aria-hidden="true"
              onAnimationEnd={handleProgressEnd}
            />
          </div>

          {/* Duas bolinhas empilhadas na borda direita (exato controle do Print 2) */}
          <div className="rv-team-card__review-controls">
            <button
              type="button"
              className="rv-team-card__review-circle"
              onClick={handlePrevReview}
              aria-label={`Previous comment on Fresha for ${specialist.name}`}
              title="Previous comment"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="rv-team-card__review-circle"
              onClick={handleNextReview}
              aria-label={`Next comment on Fresha for ${specialist.name}`}
              title="Next comment"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProfessionalsSection() {
  const { team } = useSiteContent();
  const sectionRef = useRef<HTMLElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const photoPanRef = useRef<HTMLDivElement | null>(null);
  const scrimSplitRef = useRef<HTMLDivElement | null>(null);
  const photoPanFrontRef = useRef<HTMLDivElement | null>(null);
  const frontShadeRef = useRef<HTMLDivElement | null>(null);
  const scrimSplitFrontRef = useRef<HTMLDivElement | null>(null);
  const titleFrontRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const hintInnerRef = useRef<HTMLDivElement | null>(null);
  const arcsRef = useRef<SVGSVGElement | null>(null);
  const cardSlotRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [cardsVisible, setCardsVisible] = useState(false);
  const [isDesktopLayout, setIsDesktopLayout] = useState(true);
  // Celular: os cards ficam presos na tela e passam para o lado com a rolagem. Fora dele, null
  const cardsRailRef = useRef<HTMLDivElement | null>(null);
  const cardsHoldRef = useRef<HTMLDivElement | null>(null);
  const goToCardRef = useRef<((index: number) => void) | null>(null);
  const [phoneIndex, setPhoneIndex] = useState<number | null>(null);
  const exitVeilRef = useRef<HTMLDivElement | null>(null);
  const exitEdgeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rail = cardsRailRef.current;
    const hold = cardsHoldRef.current;
    if (!rail || !hold) return;
    const phone = window.matchMedia("(max-width: 767px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const last = RIVIERA_SPECIALISTS.length - 1;
    const REST = 0.4; // parte do trecho de cada card em que ele fica parado no meio
    const SETTLE_MS = 140;
    const SWIPE_PX = 40;

    const state = { pos: 0 };
    let target = 0;
    let touching = false;
    let settle = 0;
    let swipe: { x: number; y: number } | null = null;

    const paint = () => {
      const slot = rail.firstElementChild as HTMLElement | null;
      if (!slot) return;
      const step = slot.offsetWidth + (parseFloat(getComputedStyle(rail).columnGap) || 0);
      rail.style.setProperty("--rv-team-rail-x", `${(-state.pos * step).toFixed(1)}px`);
      setPhoneIndex(Math.round(state.pos));
    };

    const moveTo = (pos: number, instant = false) => {
      if (pos === target && !instant) return;
      target = pos;
      gsap.to(state, {
        pos,
        duration: instant || reduced.matches ? 0 : 0.45,
        ease: "power3.out",
        overwrite: true,
        onUpdate: paint,
        onComplete: paint,
      });
    };

    /* Quanto da rolagem extra já passou desde que os cards prenderam na tela (px) */
    const travelled = () => {
      const { top, marginBottom } = getComputedStyle(rail);
      const natural = hold.getBoundingClientRect().top - parseFloat(marginBottom) - rail.offsetHeight;
      return parseFloat(top) - natural;
    };

    /* Rolagem -> posição: cada card tem um trecho parado, e entre eles acontece a passagem */
    const position = () => {
      const progress = Math.min(1, Math.max(0, travelled() / hold.offsetHeight));
      const raw = progress * (last + 1) - 0.5; // 0, 1, 2 no meio do trecho de cada card
      const index = Math.floor(raw);
      const between = Math.min(1, Math.max(0, (raw - index - REST / 2) / (1 - REST)));
      return Math.min(last, Math.max(0, index + between));
    };

    // Parou de rolar entre dois cards: encaixa no mais próximo, sem mexer na página
    const onSettle = () => {
      if (!touching && phone.matches) moveTo(Math.round(position()));
    };
    const queueSettle = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(onSettle, SETTLE_MS);
    };

    const onScroll = () => {
      if (!phone.matches) return;
      moveTo(position());
      queueSettle();
    };

    goToCardRef.current = (index) => {
      if (index < 0 || index > last) return;
      const offset = ((index + 0.5) / (last + 1)) * hold.offsetHeight;
      scrollToOffset(window.scrollY + offset - travelled());
    };

    // Arrastar o card para o lado também passa: leva a rolagem até o vizinho
    const onTouchStart = (event: TouchEvent) => {
      touching = true;
      const onReviews =
        event.target instanceof Element &&
        event.target.closest(".rv-team-card__reviews-viewport") !== null;
      swipe =
        onReviews || event.touches.length > 1
          ? null
          : { x: event.touches[0].clientX, y: event.touches[0].clientY };
    };
    const onTouchEnd = (event: TouchEvent) => {
      touching = event.touches.length > 0;
      queueSettle();
      const start = swipe;
      swipe = null;
      const end = event.changedTouches[0];
      if (!start || !end || event.type === "touchcancel" || !phone.matches) return;
      const dx = end.clientX - start.x;
      if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < 1.5 * Math.abs(end.clientY - start.y)) return;
      if (!rail.contains(event.target as Node)) return;
      goToCardRef.current?.(Math.round(target) + (dx < 0 ? 1 : -1));
    };

    const layout = () => {
      if (!phone.matches) {
        setPhoneIndex(null);
        return;
      }
      rail.style.setProperty("--rv-team-rail-h", `${rail.offsetHeight}px`);
      moveTo(Math.round(position()), true);
    };

    layout();
    const resize = new ResizeObserver(layout);
    resize.observe(rail);
    phone.addEventListener("change", layout);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      window.clearTimeout(settle);
      gsap.killTweensOf(state);
      goToCardRef.current = null;
      resize.disconnect();
      phone.removeEventListener("change", layout);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, []);

  // Toque na ponta de um card vizinho: traz ele para o meio em vez de abrir os links
  const handleCardPeek = (event: React.MouseEvent<HTMLDivElement>, index: number) => {
    if (phoneIndex === null || phoneIndex === index) return;
    event.preventDefault();
    event.stopPropagation();
    goToCardRef.current?.(index);
  };

  // Saída para a galeria: um degradê claro sobe da base e dissolve a seção no fundo dela
  useEffect(() => {
    const section = sectionRef.current;
    const sentinel = sentinelRef.current;
    const veil = exitVeilRef.current;
    const edge = exitEdgeRef.current;
    if (!section || !sentinel || !veil) return;

    const VEIL_H = 1.5; // altura do degradê em telas (igual ao CSS)
    const desktop = window.matchMedia("(min-width: 992px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cards = section.querySelector<HTMLElement>(".rv-team__cards-col");
    // Só o miolo do título: o GSAP já controla o elemento de fora
    const title = section.querySelector<HTMLElement>(".rv-team__title-front .rv-team__title");
    const photos = Array.from(section.querySelectorAll<HTMLElement>(".rv-team__media"));

    /* Trecho do scroll entre "from" e "to", suavizado (0 a 1) */
    const phase = (progress: number, from: number, to: number) => {
      const t = Math.min(1, Math.max(0, (progress - from) / (to - from)));
      return t * t * (3 - 2 * t);
    };
    const leave = (el: HTMLElement | null, amount: number, x: number, y: number, blur: number) => {
      if (!el) return;
      const idle = amount === 0;
      el.style.transform = idle
        ? ""
        : `translate3d(${(x * amount).toFixed(1)}px,${(y * amount).toFixed(1)}px,0)`;
      el.style.opacity = idle ? "" : (1 - amount).toFixed(3);
      el.style.filter = idle ? "" : `blur(${(blur * amount).toFixed(1)}px)`;
      el.style.visibility = amount === 1 ? "hidden" : "";
    };

    // Celular: o degradê sobe da base neste trecho
    const START = 0.58;
    const END = 0.92;
    // Computador: a foto perde a opacidade junto com a saída do card, com a seção parada
    const FADE_START = 0.16;
    const FADE_END = 0.5;
    const update = () => {
      // 0 quando a saída começa, 1 quando a galeria encaixa na tela
      const vh = window.innerHeight;
      const bottom = sentinel.getBoundingClientRect().bottom;
      const progress = Math.min(1, Math.max(0, 1 - bottom / vh));
      const animate = desktop.matches;
      const move = reduced.matches ? 0 : 1; // sem deslocamento nem blur se o sistema pedir
      const fade = animate ? phase(progress, FADE_START, FADE_END) : 0;
      const climb = 0.7 * phase(progress, START, END); // em telas
      if (animate) {
        // Fundo claro cobrindo a seção inteira: equivale à foto ficando transparente
        veil.style.transform = "none";
        veil.style.opacity = fade.toFixed(3);
      } else {
        veil.style.transform = `translate3d(0,${((1 - climb / VEIL_H) * 100).toFixed(2)}%,0)`;
        veil.style.opacity = "";
      }
      // Antes disso, só uma faixa fina na base suaviza o encontro com o fundo claro
      if (edge) edge.style.opacity = Math.min(1, progress / 0.08).toFixed(3);

      // Card sai pela direita e título desce em blur; depois só a foto fica, desfocando
      const vw = window.innerWidth;
      leave(cards, animate ? phase(progress, 0.06, 0.4) : 0, vw * 0.16 * move, 0, 14 * move);
      leave(title, animate ? phase(progress, 0.02, 0.24) : 0, 0, vh * 0.07 * move, 16 * move);
      const photoBlur = animate ? 18 * move * phase(progress, FADE_START, FADE_END) : 0;
      photos.forEach((photo) => {
        photo.style.filter = photoBlur ? `blur(${photoBlur.toFixed(1)}px)` : "";
      });

      // Navbar troca para texto escuro quando o fundo claro chega até ela
      const covered = animate ? fade > 0.5 : 1 - progress - climb + 0.25 <= 0.05;
      if (sentinel.classList.contains("nav--dark") !== covered) {
        sentinel.classList.toggle("nav--dark", covered);
        sentinel.classList.toggle("nav--light", !covered);
        window.dispatchEvent(new Event("riviera:nav-sync"));
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const sentinel = sentinelRef.current;
    const stage = stageRef.current;
    const header = headerRef.current;
    const photoPan = photoPanRef.current;
    const scrimSplit = scrimSplitRef.current;
    const photoPanFront = photoPanFrontRef.current;
    const frontShade = frontShadeRef.current;
    const scrimSplitFront = scrimSplitFrontRef.current;
    // A camada recortada (na frente do título) acompanha exatamente a foto de fundo
    const photoPans = [photoPan, photoPanFront].filter(Boolean) as HTMLElement[];
    const scrimSplits = [scrimSplit, scrimSplitFront].filter(Boolean) as HTMLElement[];
    const titleFront = titleFrontRef.current;
    const hint = hintRef.current;
    const hintInner = hintInnerRef.current;
    const arcs = arcsRef.current;

    if (!section || !sentinel || !stage || !header || !photoPan) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setCardsVisible(true);
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add("(max-width: 991px)", () => {
      setIsDesktopLayout(false);
      setCardsVisible(true);

      // Mesmo efeito do desktop: o título entra em blur e, ao rolar, desce por trás das especialistas
      const lines = header.querySelectorAll<HTMLElement>(".rv-team__title-line");
      gsap.set(header, { xPercent: -50, x: 0, y: 0 });
      const entrance = gsap.fromTo(
        lines,
        { opacity: 0, y: 24, filter: "blur(12px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.95,
          stagger: 0.14,
          ease: "power3.out",
          clearProps: "filter",
          scrollTrigger: {
            trigger: sentinel,
            start: "top 48%",
            toggleActions: "play none none reverse",
          },
        }
      );

      const descent = gsap.timeline({
        scrollTrigger: {
          trigger: sentinel,
          start: "top top",
          end: () => `+=${window.innerHeight * 0.5}`,
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      });
      descent
        .to(header, { y: () => window.innerHeight * 0.42, ease: "none", duration: 1 }, 0)
        .to(header, { opacity: 0, filter: "blur(14px)", ease: "power1.in", duration: 0.6 }, 0.4);

      return () => {
        entrance.scrollTrigger?.kill();
        entrance.kill();
        descent.scrollTrigger?.kill();
        descent.kill();
      };
    });

    mm.add("(min-width: 992px)", () => {
      setIsDesktopLayout(true);
      const slots = cardSlotRefs.current.filter(
        (el): el is HTMLDivElement => el !== null
      );

      // Calcula o pan exato da foto full-screen e do título para a coluna esquerda (sem encostar no card nem no navbar)
      const computeLeftColumnTargets = () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const cardCol = stage.querySelector<HTMLElement>(".rv-team__cards-col");
        // offsetLeft ignora o deslocamento da animação de saída do card
        const cardLeft = cardCol ? cardCol.offsetLeft : vw * 0.5;

        const leftPadding = Math.max(28, Math.min(84, vw * 0.05));
        const availableLeftW = Math.max(300, cardLeft - leftPadding - 24);
        const leftCenterX = leftPadding + availableLeftW / 2;
        const shiftX = leftCenterX - vw / 2;

        // Foto full-screen (142vw centralizado em -21vw): pan de até -20vw mantém 100% da tela coberta sem borda vazia
        const photoPanX = Math.max(-vw * 0.2, Math.min(-vw * 0.13, shiftX * 0.88));

        // Título desce por trás das especialistas até sair pela base da tela
        const headerExitY = vh - header.offsetTop + 40;

        return {
          shiftX,
          photoPanX,
          headerExitY,
          offscreenY: vh + 64,
        };
      };

      // Estado inicial explícito no GSAP
      const headerTitleLines = Array.from(
        header.querySelectorAll<HTMLElement>(".rv-team__title-line")
      );
      gsap.set(header, {
        xPercent: -50,
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        filter: "blur(0px)",
      });
      if (headerTitleLines.length > 0) {
        gsap.set(headerTitleLines, {
          opacity: 0,
          y: 30,
          filter: "blur(12px)",
        });
      }
      if (arcs) {
        gsap.set(arcs, { opacity: 0 });
      }
      if (hintInner) {
        gsap.set(hintInner, {
          opacity: 0,
          y: 14,
          filter: "blur(6px)",
        });
      }
      gsap.set(photoPans, { x: 0, y: 0, scale: 1.03 });
      if (frontShade) {
        gsap.set(frontShade, { x: 0 });
      }
      if (scrimSplits.length) {
        gsap.set(scrimSplits, { opacity: 0 });
      }
      if (hint) {
        gsap.set(hint, { xPercent: -50, y: 0, opacity: 1 });
      }
      if (titleFront) {
        gsap.set(titleFront, {
          xPercent: -50,
          x: computeLeftColumnTargets().shiftX,
          y: titleFront.offsetHeight + 80,
        });
      }

      // Estado inicial dos cards: fora da tela embaixo
      slots.forEach((slot, idx) => {
        gsap.set(slot, {
          y: window.innerHeight + 64,
          scale: 1,
          opacity: idx === 0 ? 1 : 0.98,
        });
      });

      // Animação de entrada dos elementos assim que a sessão anterior sobe e revela a foto fixa das profissionais
      const entranceTl = gsap.timeline({ paused: true });
      if (arcs) {
        entranceTl.to(
          arcs,
          {
            opacity: 1,
            duration: 0.9,
            ease: "power2.out",
          },
          0
        );
      }
      if (headerTitleLines.length > 0) {
        entranceTl.to(
          headerTitleLines,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.95,
            stagger: 0.14,
            ease: "power3.out",
            clearProps: "filter",
          },
          0.06
        );
      }
      if (hintInner) {
        entranceTl.to(
          hintInner,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.7,
            ease: "power3.out",
            clearProps: "filter",
          },
          0.36
        );
      }

      const entranceTrigger = ScrollTrigger.create({
        trigger: sentinel,
        start: "top 48%",
        onEnter: () => entranceTl.play(),
        onLeaveBack: () => entranceTl.reverse(),
      });

      if (entranceTrigger.progress > 0) {
        entranceTl.progress(1);
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sentinel,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            setCardsVisible(p >= 0.24);
            if (p >= 0.76) {
              setActiveIndex(2);
            } else if (p >= 0.5) {
              setActiveIndex(1);
            } else {
              setActiveIndex(0);
            }
          },
        },
      });

      // Pequeno respiro inicial no Frame 1 full screen — 0 -> 0.05
      tl.to({}, { duration: 0.05 });

      // Fase 1 (0.05 -> 0.36): Foto full-screen faz pan suave levando as meninas para a esquerda,
      // título desce por trás delas, reaparece na frente subindo até a base, e Card 1 sobe pela direita respeitando o navbar
      tl.to(
        photoPans,
        {
          x: () => computeLeftColumnTargets().photoPanX,
          y: 0,
          scale: 1,
          ease: "power2.inOut",
          duration: 0.31,
        },
        0.05
      );

      // O escurecimento da camada da frente fica parado na tela (anula o pan)
      if (frontShade) {
        tl.to(
          frontShade,
          {
            x: () => -computeLeftColumnTargets().photoPanX,
            ease: "power2.inOut",
            duration: 0.31,
          },
          0.05
        );
      }

      tl.to(
        header,
        {
          x: () => computeLeftColumnTargets().shiftX,
          y: () => computeLeftColumnTargets().headerExitY,
          ease: "power1.inOut",
          duration: 0.2,
        },
        0.05
      );

      // Enquanto desce, o título desfoca e some aos poucos
      tl.to(
        header,
        {
          opacity: 0,
          filter: "blur(18px)",
          ease: "power1.in",
          duration: 0.13,
        },
        0.07
      );

      if (scrimSplits.length) {
        tl.to(
          scrimSplits,
          {
            opacity: 1,
            ease: "power2.out",
            duration: 0.26,
          },
          0.08
        );
      }

      if (arcs) {
        tl.to(
          arcs,
          {
            xPercent: -6,
            scale: 1.04,
            ease: "none",
            duration: 0.95,
          },
          0.05
        );
      }

      if (hint) {
        tl.to(
          hint,
          {
            opacity: 0,
            y: 12,
            ease: "power2.out",
            duration: 0.12,
          },
          0.05
        );
      }

      if (slots[0]) {
        tl.fromTo(
          slots[0],
          { y: () => computeLeftColumnTargets().offscreenY },
          {
            y: 0,
            ease: "power2.out",
            duration: 0.3,
          },
          0.08
        );
      }

      if (titleFront) {
        tl.fromTo(
          titleFront,
          {
            xPercent: -50,
            x: () => computeLeftColumnTargets().shiftX,
            y: () => titleFront.offsetHeight + 80,
          },
          {
            xPercent: -50,
            x: () => computeLeftColumnTargets().shiftX,
            y: 0,
            ease: "power3.out",
            duration: 0.16,
          },
          0.24
        );
      }

      // Fase 2 (0.42 -> 0.68): Card 2 sobe sobre o Card 1 (efeito pilha Clingr)
      if (slots[0] && slots[1]) {
        tl.to(
          slots[0],
          {
            scale: 0.94,
            y: -14,
            opacity: 0.28,
            ease: "power2.inOut",
            duration: 0.24,
          },
          0.43
        );

        tl.fromTo(
          slots[1],
          { y: () => computeLeftColumnTargets().offscreenY },
          {
            y: 0,
            ease: "power2.out",
            duration: 0.25,
          },
          0.43
        );
      }

      // Fase 3 (0.70 -> 0.94): Card 3 sobe sobre o Card 2
      if (slots[1] && slots[2]) {
        tl.to(
          slots[1],
          {
            scale: 0.94,
            y: -14,
            opacity: 0.28,
            ease: "power2.inOut",
            duration: 0.24,
          },
          0.7
        );

        tl.fromTo(
          slots[2],
          { y: () => computeLeftColumnTargets().offscreenY },
          {
            y: 0,
            ease: "power2.out",
            duration: 0.24,
          },
          0.7
        );
      }

      // Breve respiro no final com o 3º card em foco (0.94 -> 1.0)
      tl.to({}, { duration: 0.06 }, 0.94);

      return () => {
        entranceTrigger.kill();
        entranceTl.kill();
        tl.kill();
      };
    });

    // Recalcula alinhamentos após carregamento das fontes Albra / Montserrat
    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }

    return () => {
      cancelled = true;
      mm.revert();
    };
  }, []);

  const titleLines = team.title.filter(Boolean).map((line, index) => (
    <span key={index} className="rv-team__title-line">
      {line}
    </span>
  ));

  return (
    <section
      ref={sectionRef}
      className="rv-team"
      aria-label="Our Specialists"
    >
      <div
        ref={sentinelRef}
        id="professionals"
        className="rv-team__section-sentinel section nav--light"
        aria-hidden="true"
      />
      <div ref={stageRef} className="rv-team__stage">
        {/* Foto full screen das profissionais (100vw x 100svh) com pan suave para a esquerda no scroll */}
        <div className="rv-team__media">
          <div ref={photoPanRef} className="rv-team__photo-pan">
            <img
              src={TEAM_GROUP_PHOTO}
              alt="Riviera Beauty Sydney team of Nanoplasty and hair smoothing specialists"
              className="rv-team__photo"
            />
          </div>
        </div>

        {/* Scrims editoriais quentes para leitura impecável do título e profundidade com o card */}
        <div className="rv-team__scrim" aria-hidden="true" />
        <div ref={scrimSplitRef} className="rv-team__scrim-split" aria-hidden="true" />

        {/* Arcos geométricos finos sutis (mesma linguagem do Welcome Riviera) */}
        <svg
          ref={arcsRef}
          className="rv-team__arcs"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <circle
            cx="720"
            cy="750"
            r="580"
            stroke="rgba(255, 247, 240, 0.12)"
            strokeWidth="1"
          />
          <circle
            cx="210"
            cy="890"
            r="460"
            stroke="rgba(255, 247, 240, 0.08)"
            strokeWidth="1"
          />
          <circle
            cx="1240"
            cy="890"
            r="450"
            stroke="rgba(255, 247, 240, 0.08)"
            strokeWidth="1"
          />
        </svg>

        {/* Cabeçalho limpo sem pílula (Print 1) → desce por trás das especialistas ao rolar */}
        <div ref={headerRef} className="rv-team__header">
          <h2 className="rv-team__title">
            {titleLines}
          </h2>
        </div>

        {/* Recorte das 3 especialistas na frente do título (texto passa por trás delas) */}
        <div className="rv-team__media rv-team__media--front" aria-hidden="true">
          <div ref={photoPanFrontRef} className="rv-team__photo-pan rv-team__photo-pan--front">
            <img src={TEAM_GROUP_CUTOUT} alt="" className="rv-team__photo" />
            <div ref={frontShadeRef} className="rv-team__front-shade">
              <div className="rv-team__scrim" />
              <div ref={scrimSplitFrontRef} className="rv-team__scrim-split" />
            </div>
          </div>
        </div>

        {/* Dica discreta de scroll no Frame 1 */}
        <div ref={hintRef} className="rv-team__scroll-hint" aria-hidden="true">
          <div ref={hintInnerRef} className="rv-team__scroll-hint-inner">
            <ArrowDown size={12} />
            <span>{team.hint}</span>
          </div>
        </div>

        {/* Mesmo título, agora na frente: sobe da base e para embaixo das especialistas */}
        <div ref={titleFrontRef} className="rv-team__title-front" aria-hidden="true">
          <div className="rv-team__title">
            {titleLines}
          </div>
        </div>

        {/* Coluna direita com pilha de cards (com margem de segurança abaixo do navbar) */}
        <div ref={cardsRailRef} className="rv-team__cards-col">
          {RIVIERA_SPECIALISTS.map((specialist, index) => (
            <div
              key={specialist.id}
              ref={(el) => {
                cardSlotRefs.current[index] = el;
              }}
              /* Todos recebem clique: o card da frente cobre os de trás já enquanto sobe */
              className={`rv-team__card-slot${cardsVisible ? " is-interactive" : ""}${
                phoneIndex !== null && phoneIndex !== index ? " is-aside" : ""
              }`}
              style={{ zIndex: index + 1 }}
              onClickCapture={(event) => handleCardPeek(event, index)}
            >
              <SpecialistCard
                specialist={{
                  ...specialist,
                  ...team.people[index],
                  photo: team.people[index].photo.src,
                }}
                isActive={
                  phoneIndex !== null
                    ? phoneIndex === index
                    : !isDesktopLayout || (cardsVisible && activeIndex === index)
                }
              />
            </div>
          ))}
        </div>
        {/* Celular: rolagem extra em que os cards ficam presos na tela */}
        <div ref={cardsHoldRef} className="rv-team__cards-hold" aria-hidden="true" />

        <div ref={exitEdgeRef} className="rv-team__exit-edge" aria-hidden="true" />
        <div ref={exitVeilRef} className="rv-team__exit-veil" aria-hidden="true" />
      </div>
    </section>
  );
}
