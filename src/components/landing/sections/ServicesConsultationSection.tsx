"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";
import { ArrowRight } from "lucide-react";
import { FRESHA_ALL_SERVICES_URL } from "@/data/landing/freshaLinks";
import { scrollToSection } from "@/lib/scroll/lenis";
import { HeroCardsCarousel } from "@/components/landing/ui/HeroCardsCarousel";
import { FreshaLogoSvg } from "@/components/landing/ui/FreshaLogoSvg";

const loadConsultationWindow = () =>
  import("@/components/windows/ServiceConsultationWindow").then(
    (mod) => mod.ServiceConsultationWindow
  );

const ServiceConsultationWindow = dynamic(loadConsultationWindow, {
  ssr: false,
});

const THREE_WOMEN_IMG = "/img/landing/services-women.webp";

const TITLE_LINES = [
  ["Wash,", "dry naturally"],
  ["and walk out", "the door."],
];

const SERVICES_STACK_CARDS = [
  {
    id: "group-booking",
    eyebrow: "GROUP BOOKING",
    summary: "Book treatments together with friends or family in one session.",
    img: "/img/landing/card-nanoplastia.webp",
    alt: "Group booking treatments at Riviera Beauty",
    href: "#gift-booking",
  },
  {
    id: "gift-card",
    eyebrow: "GIFT CARD",
    summary: "Give a Riviera Beauty ritual with instant digital delivery.",
    img: "/img/landing/card-humidity.webp",
    alt: "Riviera Beauty digital gift card",
    href: "#gift-booking",
  },
];

export function ServicesConsultationSection() {
  const [consultationMounted, setConsultationMounted] = useState(false);
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [stackOpen, setStackOpen] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);

  const preloadConsultation = useCallback(() => {
    void loadConsultationWindow();
  }, []);

  const handleOpenConsultation = useCallback(() => {
    setConsultationMounted(true);
    setConsultationOpen(true);
  }, []);

  const handleCloseConsultation = useCallback(() => {
    setConsultationOpen(false);
  }, []);

  const handleCardSelect = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (!href.startsWith("#")) return;
      event.preventDefault();
      scrollToSection(href.slice(1));
    },
    []
  );

  useEffect(() => {
    const section = sectionRef.current;
    const sheet = sheetRef.current;
    const hold = section?.parentElement ?? section;
    if (!section || !sheet || !hold) return;

    // O CSS decide onde travar: no topo, ou pela base se o conteúdo for mais alto que a tela
    const syncHoldTop = () => {
      section.style.setProperty("--srv-height", `${section.offsetHeight}px`);
    };
    syncHoldTop();
    const holdObserver = new ResizeObserver(syncHoldTop);
    holdObserver.observe(section);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      sheet.style.left = "0px";
      sheet.style.right = "0px";
      sheet.style.borderRadius = "0px";
      return () => holdObserver.disconnect();
    }

    gsap.registerPlugin(ScrollTrigger);

    const blurTextEls = Array.from(
      section.querySelectorAll<HTMLElement>(".rv-services-stage__blur-text")
    );
    const splits: SplitType[] = [];
    const allChars: HTMLElement[] = [];

    blurTextEls.forEach((el) => {
      const split = new SplitType(el, { types: ["words", "chars"] });
      splits.push(split);
      if (split.chars) {
        allChars.push(...split.chars);
      }
    });

    const ctx = gsap.context(() => {
      const stage = section.querySelector<HTMLElement>(".rv-services-stage");
      const buttons = section.querySelectorAll<HTMLElement>(".rv-services-stage__btn");
      const portrait = section.querySelector<HTMLElement>(".rv-services-stage__portrait");
      const stack = section.querySelectorAll<HTMLElement>(".rv-services-stack, .rv-services-cards");

      // Estado inicial antes da chegada
      if (allChars.length > 0) {
        gsap.set(allChars, { opacity: 0, y: 16, filter: "blur(12px)" });
      }
      if (buttons.length > 0) {
        gsap.set(buttons, { opacity: 0, y: 14, filter: "blur(5px)" });
      }
      if (stack.length > 0) {
        gsap.set(stack, { opacity: 0, y: 18, filter: "blur(5px)" });
      }
      if (portrait) {
        gsap.set(portrait, {
          opacity: 0,
          y: 26,
          scale: 0.985,
        });
      }

      // 1) Expansão contínua do box branco arredondado conforme a rolagem
      const getInsetPx = () => Math.min(96, Math.max(18, window.innerWidth * 0.06));
      const getRadiusPx = () => Math.min(40, Math.max(24, window.innerWidth * 0.028));

      const expandState = { p: 0 };
      const applySheetFrame = () => {
        const inv = 1 - Math.min(1, Math.max(0, expandState.p));
        const inset = getInsetPx() * inv;
        const radius = getRadiusPx() * inv;

        sheet.style.left = `${inset.toFixed(2)}px`;
        sheet.style.right = `${inset.toFixed(2)}px`;
        sheet.style.borderTopLeftRadius = `${radius.toFixed(2)}px`;
        sheet.style.borderTopRightRadius = `${radius.toFixed(2)}px`;
        sheet.style.borderBottomLeftRadius = `${(radius * 0.6).toFixed(2)}px`;
        sheet.style.borderBottomRightRadius = `${(radius * 0.6).toFixed(2)}px`;

        if (stage) {
          const s = 0.95 + 0.05 * (1 - inv);
          stage.style.transform = `scale(${s.toFixed(4)})`;
        }
      };

      applySheetFrame();

      gsap.to(expandState, {
        p: 1,
        ease: "none",
        onUpdate: applySheetFrame,
        scrollTrigger: {
          trigger: hold,
          start: "top 95%",
          end: "top 10%",
          scrub: 0.35,
          invalidateOnRefresh: true,
          onRefresh: applySheetFrame,
        },
      });

      // 2) Coreografia de entrada em disparo único: no celular os botões/cards chegam mais rápido
      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      const revealTl = gsap.timeline({
        paused: true,
        defaults: { ease: "power3.out" },
      });

      if (allChars.length > 0) {
        revealTl.to(
          allChars,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: isMobile ? 0.72 : 1.05,
            stagger: { amount: isMobile ? 0.45 : 0.95, from: "start" },
            ease: "power2.out",
            clearProps: "filter",
          },
          0
        );
      }

      if (portrait) {
        revealTl.to(
          portrait,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: isMobile ? 0.95 : 1.4,
            ease: "power2.out",
          },
          0.14
        );
      }

      if (buttons.length > 0) {
        revealTl.to(
          buttons,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.62,
            stagger: 0.08,
            clearProps: "filter",
          },
          isMobile ? 0.68 : 1.92
        );
      }

      if (stack.length > 0) {
        revealTl.to(
          stack,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.65,
            clearProps: "filter",
          },
          isMobile ? 0.82 : 2.08
        );
      }

      const revealTrigger = ScrollTrigger.create({
        trigger: hold,
        start: "top 72%",
        once: true,
        onEnter: () => revealTl.play(),
      });

      if (
        revealTrigger.progress > 0 ||
        window.scrollY > hold.offsetTop - window.innerHeight * 0.72
      ) {
        revealTl.play();
      }
    }, sectionRef);

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          ScrollTrigger.refresh();
        }
      });
    }

    return () => {
      cancelled = true;
      holdObserver.disconnect();
      splits.forEach((s) => s.revert());
      if (sheet) {
        sheet.style.left = "";
        sheet.style.right = "";
        sheet.style.borderRadius = "";
      }
      ctx.revert();
    };
  }, []);

  return (
    <>
      {/* Trilho um pouco mais alto que a seção: ela trava por uma rolagem antes de subir */}
      <div id="services" className="rv-services-hold">
      <section ref={sectionRef} className="rv-services section nav--dark">
        {/* Box branco arredondado que cresce suavemente até 100% da tela conforme a rolagem */}
        <div ref={sheetRef} className="rv-services__sheet" aria-hidden="true">
          <svg
            className="rv-services__arcs"
            viewBox="0 0 1440 900"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <circle
              cx="720"
              cy="780"
              r="560"
              stroke="rgba(56, 39, 24, 0.13)"
              strokeWidth="2.4"
            />
            <circle
              cx="220"
              cy="900"
              r="440"
              stroke="rgba(56, 39, 24, 0.095)"
              strokeWidth="2"
            />
            <circle
              cx="1220"
              cy="900"
              r="440"
              stroke="rgba(56, 39, 24, 0.095)"
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="rv-services-stage">
          <div className="rv-services-stage__header">
            <h2 className="rv-services-stage__title">
              {/* No desktop são 2 linhas; no celular cada parte vira uma linha, com o texto maior */}
              {TITLE_LINES.map((parts) => (
                <span key={parts[0]} className="rv-services-stage__title-line">
                  {parts.map((part, index) => (
                    <React.Fragment key={part}>
                      {index > 0 && " "}
                      <span className="rv-services-stage__title-part rv-services-stage__blur-text">
                        {part}
                      </span>
                    </React.Fragment>
                  ))}{" "}
                </span>
              ))}
            </h2>

            <div className="rv-services-stage__actions">
              <button
                type="button"
                className="rv-services-stage__btn rv-services-stage__btn--primary"
                onMouseEnter={preloadConsultation}
                onFocus={preloadConsultation}
                onClick={handleOpenConsultation}
              >
                <span>Discover Your Treatment</span>
                <ArrowRight size={13} aria-hidden="true" />
              </button>

              <a
                href={FRESHA_ALL_SERVICES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rv-services-stage__btn rv-services-stage__btn--fresha"
                title="Open the complete Riviera Beauty menu on Fresha"
              >
                <FreshaLogoSvg size={12} />
                <span>Open Fresha</span>
              </a>
            </div>
          </div>

          <div className="rv-services-stage__portrait-wrap">
            <img
              src={THREE_WOMEN_IMG}
              alt="Three women with glossy, smooth, naturally styled hair — Riviera Beauty treatments"
              className="rv-services-stage__portrait"
              decoding="async"
            />
          </div>

          {/* Celular: os mesmos cards em rolagem horizontal */}
          <div className="rv-services-cards">
            <HeroCardsCarousel
              cards={SERVICES_STACK_CARDS}
              label="Group booking and gift cards"
              tone="olive"
              onSelect={handleCardSelect}
            />
          </div>

          {/* Pilha de cards expansível no canto inferior direito — Group Booking + Gift Card */}
          <div
            className={`rv-services-stack${stackOpen ? " is-expanded" : ""}`}
            onMouseEnter={() => setStackOpen(true)}
            onMouseLeave={() => setStackOpen(false)}
            onFocus={() => setStackOpen(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setStackOpen(false);
              }
            }}
            aria-label="Group booking and gift cards"
          >
            {SERVICES_STACK_CARDS.map((card, index) => (
              <a
                key={card.id}
                href={card.href}
                className={`rv-services-stack__card rv-services-stack__card--${index}`}
                onClick={(e) => {
                  if (!stackOpen && window.matchMedia("(hover: none)").matches) {
                    e.preventDefault();
                    setStackOpen(true);
                    return;
                  }
                  handleCardSelect(e, card.href);
                }}
              >
                <div className="rv-services-stack__media">
                  <img
                    src={card.img}
                    alt={card.alt}
                    className="rv-services-stack__img"
                  />
                </div>
                <div className="rv-services-stack__body">
                  <span className="rv-services-stack__eyebrow">{card.eyebrow}</span>
                  <p className="rv-services-stack__text">{card.summary}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
      </div>

      {consultationMounted && (
        <ServiceConsultationWindow
          isOpen={consultationOpen}
          onClose={handleCloseConsultation}
        />
      )}
    </>
  );
}
