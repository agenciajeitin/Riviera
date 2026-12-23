"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, Type } from "lucide-react";
import { destroyLenis, initLenis, scrollToSection } from "@/js/lenis";
import { RivieraLogoSvg } from "./icons/RivieraLogoSvg";
import { GlassScrollbar } from "./GlassScrollbar";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Services", href: "#services" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

// Foto de fundo do hero (provisória até entrar o vídeo)
const HERO_BG = "/img/hero-site.jpg";

// Foto editorial da fundadora na Sessão 2 (expande do quadro inline para tela cheia no scroll)
const ABOUT_FOUNDER_IMG = "/img/about-founder.jpg";
const ABOUT_FOUNDER_CUTOUT = "/img/about-founder-cutout.png";
const ABOUT_IMG_ASPECT = 2000 / 1333;
// Ponto focal do rosto/ombros na foto (frações da imagem original) e object-position final
const ABOUT_FOCAL_X = 0.615;
const ABOUT_FOCAL_Y = 0.23;
const ABOUT_OBJ_POS_X = 0.62;
const ABOUT_OBJ_POS_Y = 0.2;

const ABOUT_METRICS = [
  { value: "450+", label: "Five-star Google reviews" },
  { value: "Top 5", label: "Salons in Australia" },
  { value: "100%", label: "Straight result guarantee" },
];

// Pilha de cards do canto inferior direito (índice 0 = frente / base)
const STACK_CARDS = [
  {
    id: "nanoplastia",
    eyebrow: "NANOPLASTIA",
    summary: "Organic smoothing for 100% straight, frizz-free hair even air-dried.",
    img: "/img/edited-4-1-1-a9598d.png",
    alt: "Nanoplastia smoothing ritual",
    href: "#about",
  },
  {
    id: "humidity",
    eyebrow: "HUMIDITY SHIELD",
    summary: "Custom formulas built to hold sleekness through Sydney's coastal air.",
    img: "/img/cosmetic-oil-transparent-bottle-with-stone-2-1-a9599a.png",
    alt: "Botanical smoothing serum",
    href: "#about",
  },
  {
    id: "routine",
    eyebrow: "EFFORTLESS ROUTINE",
    summary: "Wash, dry naturally, and step out with glossy, salon-smooth hair.",
    img: "/img/woman-getting-back-massage-from-masseur-1-1-1-a95998.png",
    alt: "Riviera Beauty wellness experience",
    href: "#about",
  },
];

export function HomeHeroClient() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [activeNav, setActiveNav] = useState("#home");
  const [stackOpen, setStackOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setStackOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Rolagem suave Lenis (mesmo motor do site de referência)
  useEffect(() => {
    initLenis();
    return () => {
      destroyLenis();
    };
  }, []);

  // Coreografia de entrada do Hero + revelação e expansão smooth da Sessão 2 (GSAP + ScrollTrigger)
  useEffect(() => {
    if (!pageRef.current) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const root = pageRef.current;
    const introSection = root.querySelector<HTMLElement>(".home__intro");
    const introStage = root.querySelector<HTMLElement>(".home__intro-stage");
    const introCopy = root.querySelector<HTMLElement>(".home__intro-copy");
    const expandLayer = root.querySelector<HTMLElement>(".home__intro-expand-layer");
    const expandImg = root.querySelector<HTMLImageElement>(".home__intro-expand-img");
    const cutoutImg = root.querySelector<HTMLImageElement>(".home__intro-cutout-img");
    const aboutArcs = root.querySelector<HTMLElement>(".home__about-arcs");
    const aboutDisplay = root.querySelector<HTMLElement>(".home__about-display");
    const aboutDisplayParts = root.querySelectorAll<HTMLElement>(".home__about-display-part");
    const aboutDetails = root.querySelector<HTMLElement>(".home__about-details");

    const getActiveSlot = (): HTMLElement | null => {
      if (!introStage) return null;
      const slots = Array.from(
        introStage.querySelectorAll<HTMLElement>(".home__intro-photo-slot")
      );
      return (
        slots.find((el) => el.offsetWidth > 0 && el.offsetHeight > 0) ?? null
      );
    };

    const computeExpandMetrics = () => {
      if (!introStage) {
        return {
          slotTop: 0,
          slotRight: 0,
          slotBottom: 0,
          slotLeft: 0,
          slotRadius: 18,
          x0: 0,
          y0: 0,
          scale0: 1,
        };
      }

      const stageRect = introStage.getBoundingClientRect();
      const stageW = Math.max(1, stageRect.width);
      const stageH = Math.max(1, stageRect.height);
      const slot = getActiveSlot();

      if (!slot) {
        return {
          slotTop: 0,
          slotRight: 0,
          slotBottom: 0,
          slotLeft: 0,
          slotRadius: 18,
          x0: 0,
          y0: 0,
          scale0: 1,
        };
      }

      const slotRect = slot.getBoundingClientRect();
      const slotLeft = Math.max(0, slotRect.left - stageRect.left);
      const slotTop = Math.max(0, slotRect.top - stageRect.top);
      const slotW = Math.max(1, slotRect.width);
      const slotH = Math.max(1, slotRect.height);
      const slotRight = Math.max(0, stageW - (slotLeft + slotW));
      const slotBottom = Math.max(0, stageH - (slotTop + slotH));
      const slotRadius =
        parseFloat(window.getComputedStyle(slot).borderTopLeftRadius) || 18;

      // Calcula a posição exata do ponto focal (rosto/ombros) na imagem em modo object-fit: cover
      const stageAspect = stageW / stageH;
      let renderedW: number;
      let renderedH: number;
      let offsetX: number;
      let offsetY: number;

      if (stageAspect >= ABOUT_IMG_ASPECT) {
        renderedW = stageW;
        renderedH = stageW / ABOUT_IMG_ASPECT;
        offsetX = 0;
        offsetY = (stageH - renderedH) * ABOUT_OBJ_POS_Y;
      } else {
        renderedH = stageH;
        renderedW = stageH * ABOUT_IMG_ASPECT;
        offsetX = (stageW - renderedW) * ABOUT_OBJ_POS_X;
        offsetY = 0;
      }

      const focalX = offsetX + ABOUT_FOCAL_X * renderedW;
      const focalY = offsetY + ABOUT_FOCAL_Y * renderedH;

      const slotCenterX = slotLeft + slotW / 2;
      const slotCenterY = slotTop + slotH / 2;

      // Escala mínima para o quadro da imagem cobrir 100% do slot (sempre <= 1 para expandir suavemente)
      const minBoxScale = Math.max(slotW / stageW, slotH / stageH) * 1.02;
      const desiredScale = Math.min(
        1,
        Math.max(minBoxScale, (slotH / renderedH) * 2.85)
      );

      // Centraliza no rosto/ombros e garante cobertura absoluta dos 4 cantos arredondados em desktop e mobile
      const idealX0 = slotCenterX - focalX * desiredScale;
      const idealY0 = slotCenterY - focalY * desiredScale;
      const x0 = Math.min(
        slotLeft,
        Math.max(slotLeft + slotW - stageW * desiredScale, idealX0)
      );
      const y0 = Math.min(
        slotTop,
        Math.max(slotTop + slotH - stageH * desiredScale, idealY0)
      );

      return {
        slotTop,
        slotRight,
        slotBottom,
        slotLeft,
        slotRadius,
        x0,
        y0,
        scale0: desiredScale,
      };
    };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out", duration: 0.9 },
      });

      tl.from(".home__top", { y: -16, opacity: 0, duration: 0.7 }, 0)
        .from(".home__title", { y: 28, opacity: 0, duration: 0.85 }, 0.14)
        .from(".home__subtitle", { y: 20, opacity: 0, duration: 0.75 }, 0.26)
        .from(".home__bottom", { y: 20, opacity: 0, duration: 0.8 }, 0.36);

      // Revelação editorial da tipografia da Sessão 2 ao entrar na tela
      gsap.from(".home__intro-heading", {
        y: 38,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".home__intro",
          start: "top 78%",
          once: true,
        },
      });

      // Expansão comprometida (one-shot smooth, sem nunca travar no meio) + Parallax Clingr no scroll
      if (introSection && introStage && introCopy && expandLayer && expandImg) {
        introStage.classList.add("is-expand-ready");
        expandImg.style.transformOrigin = "0 0";
        if (cutoutImg) cutoutImg.style.transformOrigin = "0 0";

        let metrics = computeExpandMetrics();
        const expandState = { p: 0, drift: 0 };

        const applyExpandFrame = () => {
          const p = Math.min(1, Math.max(0, expandState.p));
          const drift = Math.min(1, Math.max(0, expandState.drift));
          const inv = 1 - p;

          const top = metrics.slotTop * inv;
          const right = metrics.slotRight * inv;
          const bottom = metrics.slotBottom * inv;
          const left = metrics.slotLeft * inv;
          const radius = metrics.slotRadius * inv;

          // Leve zoom respiratório (1 -> 1.035) mantendo fundo e recorte 100% travados juntos
          const stageRect = introStage.getBoundingClientRect();
          const driftScale = 1 + drift * 0.035;
          const scale = (metrics.scale0 + (1 - metrics.scale0) * p) * driftScale;
          const driftOffsetX = -(stageRect.width * (driftScale - 1)) * 0.56;
          const driftOffsetY = -(stageRect.height * (driftScale - 1)) * 0.22;

          const x = metrics.x0 * inv + driftOffsetX * p;
          const y = metrics.y0 * inv + driftOffsetY * p;

          const transformStr = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
          expandLayer.style.clipPath = `inset(${top.toFixed(2)}px ${right.toFixed(2)}px ${bottom.toFixed(2)}px ${left.toFixed(2)}px round ${radius.toFixed(2)}px)`;
          expandImg.style.transform = transformStr;
          if (cutoutImg) {
            cutoutImg.style.transform = transformStr;
          }
        };

        const measureMetricsUnscaled = () => {
          const prevTransform = introCopy.style.transform;
          introCopy.style.transform = "none";
          metrics = computeExpandMetrics();
          introCopy.style.transform = prevTransform;
        };

        // Posiciona o frame inicial imediatamente antes do primeiro scroll
        applyExpandFrame();

        // Estado inicial da camada atrás da mulher (arcos + título editorial com blur cinematográfico)
        if (aboutArcs) {
          gsap.set(aboutArcs, { opacity: 0, scale: 0.98, yPercent: 3 });
        }
        if (aboutDisplay) {
          gsap.set(aboutDisplay, { y: "6vh" });
        }
        if (aboutDisplayParts.length > 0) {
          aboutDisplayParts.forEach((el, idx) => {
            const isLast = idx === aboutDisplayParts.length - 1;
            gsap.set(el, {
              opacity: 0,
              y: isLast ? 52 : 40 + idx * 4,
              filter: isLast ? "blur(14px)" : `blur(${8 + idx * 2}px)`,
            });
          });
        }

        // 1) Animações comprometidas separadas (abrir cadenciado / fechar imediato sem esperar o texto)
        let stateTl: gsap.core.Timeline | null = null;

        const playOpen = (instant = false) => {
          stateTl?.kill();
          introSection.classList.add("nav--light");
          introSection.classList.remove("nav--dark");

          if (instant) {
            expandState.p = 1;
            applyExpandFrame();
            gsap.set(introCopy, { opacity: 0, scale: 0.96 });
            if (aboutArcs) gsap.set(aboutArcs, { opacity: 1 });
            if (aboutDisplayParts.length > 0) {
              gsap.set(aboutDisplayParts, { opacity: 1, y: 0, filter: "blur(0px)" });
            }
            return;
          }

          const tl = gsap.timeline();
          stateTl = tl;

          tl.to(
            expandState,
            {
              p: 1,
              duration: 0.85,
              ease: "power3.inOut",
              onUpdate: applyExpandFrame,
            },
            0
          );

          tl.to(
            introCopy,
            {
              opacity: 0,
              scale: 0.96,
              duration: 0.36,
              ease: "power2.in",
            },
            0
          );

          if (aboutArcs) {
            tl.to(
              aboutArcs,
              {
                opacity: 1,
                duration: 0.75,
                ease: "power2.out",
              },
              0.52
            );
          }

          // Entrada pausada das 3 linhas com foco progressivo (blur suave especialmente na última palavra "Beauty")
          if (aboutDisplayParts.length > 0) {
            aboutDisplayParts.forEach((el, idx) => {
              const isLast = idx === aboutDisplayParts.length - 1;
              tl.to(
                el,
                {
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                  duration: isLast ? 1.25 : 0.98 + idx * 0.08,
                  ease: isLast ? "power2.out" : "power3.out",
                },
                0.56 + idx * 0.19
              );
            });
          }
        };

        const playClose = () => {
          stateTl?.kill();
          introSection.classList.remove("nav--light");
          introSection.classList.add("nav--dark");

          const tl = gsap.timeline();
          stateTl = tl;

          // Fecha a imagem IMEDIATAMENTE (t = 0) em paralelo com a saída rápida do texto
          tl.to(
            expandState,
            {
              p: 0,
              duration: 0.56,
              ease: "power3.inOut",
              onUpdate: applyExpandFrame,
            },
            0
          );

          if (aboutArcs) {
            tl.to(
              aboutArcs,
              {
                opacity: 0,
                duration: 0.22,
                ease: "power2.out",
              },
              0
            );
          }

          if (aboutDisplayParts.length > 0) {
            aboutDisplayParts.forEach((el, idx) => {
              const isLast = idx === aboutDisplayParts.length - 1;
              tl.to(
                el,
                {
                  opacity: 0,
                  y: isLast ? 44 : 32 + idx * 4,
                  filter: isLast ? "blur(12px)" : `blur(${6 + idx * 2}px)`,
                  duration: 0.22,
                  ease: "power2.out",
                },
                0
              );
            });
          }

          tl.to(
            introCopy,
            {
              opacity: 1,
              scale: 1,
              duration: 0.4,
              ease: "power2.out",
            },
            0.14
          );
        };

        const openTrigger = ScrollTrigger.create({
          trigger: introSection,
          start: "top -40px",
          onEnter: () => playOpen(false),
          onLeaveBack: () => playClose(),
          onRefresh: () => {
            measureMetricsUnscaled();
            applyExpandFrame();
          },
        });

        // Se a página carregar já rolada abaixo do gatilho, exibe direto em tela cheia
        if (openTrigger.progress > 0) {
          playOpen(true);
        }

        // 2) Parallax contínuo estilo Clingr enquanto o usuário desliza pela foto já aberta em tela cheia
        const parallaxTl = gsap.timeline({
          scrollTrigger: {
            trigger: introSection,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });

        if (aboutArcs) {
          parallaxTl.to(
            aboutArcs,
            {
              scale: 1.04,
              yPercent: -7,
              ease: "none",
              duration: 1,
            },
            0
          );
        }

        if (aboutDisplay) {
          parallaxTl.to(
            aboutDisplay,
            {
              y: "-14vh",
              ease: "none",
              duration: 1,
            },
            0
          );
        }

        parallaxTl.to(
          expandState,
          {
            drift: 1,
            ease: "none",
            duration: 1,
            onUpdate: applyExpandFrame,
          },
          0
        );

        // Continuidade do parallax quando o card branco sobe (sem congelar ao despinar!)
        if (aboutDetails && aboutDisplay) {
          gsap.to(aboutDisplay, {
            yPercent: -10,
            ease: "none",
            scrollTrigger: {
              trigger: aboutDetails,
              start: "top bottom",
              end: "top top",
              scrub: 0.5,
            },
          });
        }
      }

      // Entrada suave do card editorial flutuante do About Us
      gsap.from(".home__about-card", {
        y: 44,
        opacity: 0,
        duration: 0.95,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".home__about-details",
          start: "top 82%",
          once: true,
        },
      });
    }, pageRef);

    // Recalcula coordenadas assim que as fontes Albra terminam de carregar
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
      introStage?.classList.remove("is-expand-ready");
      introSection?.classList.remove("nav--light");
      introSection?.classList.add("nav--dark");
      if (expandLayer) expandLayer.style.clipPath = "";
      if (expandImg) {
        expandImg.style.transform = "";
        expandImg.style.transformOrigin = "";
      }
      if (cutoutImg) {
        cutoutImg.style.transform = "";
        cutoutImg.style.transformOrigin = "";
      }
      ctx.revert();
    };
  }, []);

  const handleSmoothScroll = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (!href.startsWith("#")) return;
    const id = href.slice(1);
    const target = document.getElementById(id);
    if (target || id === "home") {
      e.preventDefault();
      setActiveNav(href);
      scrollToSection(id === "home" ? "top" : id);
    }
  };

  return (
    <div ref={pageRef} className="home__page">
      {/* ─── SESSÃO 1: HERO (fixo no topo para a sessão 2 subir por cima) ─── */}
      <section className="home__hero section nav--light" id="home">
        <img src={HERO_BG} alt="" aria-hidden="true" className="home__bg" />
        <div aria-hidden="true" className="home__overlay" />

        {/* TOPO: logo | menu em pill | CTA */}
        <header className="home__top">
          <Link
            href="#home"
            className="home__logo"
            aria-label="Riviera Beauty — Home"
            onClick={(e) => handleSmoothScroll(e, "#home")}
          >
            <RivieraLogoSvg className="home__logo-svg" />
          </Link>

          <nav className="home__nav desktop__content" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const isActive = activeNav === link.href;
              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleSmoothScroll(e, link.href)}
                  className={isActive ? "home__nav__link is-active" : "home__nav__link"}
                  aria-current={isActive ? "page" : undefined}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="home__top-actions">
            <Link
              href="/fonts"
              className="home__fonts-link"
              title="Abrir painel para testar todas as fontes instaladas"
            >
              <Type size={13} aria-hidden="true" />
              <span>Fontes</span>
            </Link>

            <a
              href="/reference"
              target="_blank"
              rel="noopener noreferrer"
              className="home__cta"
              title="Abrir site de referência em nova janela"
            >
              <span>Book Appointment</span>
              <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>
        </header>

        {/* MEIO: título display + subtítulo */}
        <div className="home__mid">
          <h1 className="home__title">
            <span
              className="home__title-line"
              style={{ display: "block", whiteSpace: "nowrap" }}
            >
              Wake up with
            </span>
            <span
              className="home__title-line"
              style={{ display: "block", whiteSpace: "nowrap" }}
            >
              straight hair,
            </span>
            <span
              className="home__title-line"
              style={{ display: "block", whiteSpace: "nowrap" }}
            >
              ready for everyday
            </span>
            <span
              className="home__title-line"
              style={{ display: "block", whiteSpace: "nowrap" }}
            >
              life in Sydney.
            </span>
          </h1>
          <p className="home__subtitle" style={{ maxWidth: "none" }}>
            <span
              className="home__subtitle-line"
              style={{ display: "block", whiteSpace: "nowrap" }}
            >
              Personalised Nanoplastia and smoothing treatments built for Sydney&apos;s
            </span>
            <span
              className="home__subtitle-line"
              style={{ display: "block", whiteSpace: "nowrap" }}
            >
              coastal humidity and full calendars. Wash, dry naturally and walk out the door.
            </span>
          </p>
        </div>

        {/* FUNDO: pill scroll to discover (esq.) | pilha de cards expansível (dir.) */}
        <div className="home__bottom">
          <a
            href="#about"
            className="home__scroll-pill"
            onClick={(e) => handleSmoothScroll(e, "#about")}
          >
            <span className="home__scroll-pill__icon" aria-hidden="true">
              <ArrowDown size={13} />
            </span>
            <span>Scroll to discover</span>
          </a>

          <div
            className={`home__stack${stackOpen ? " is-expanded" : ""}`}
            onMouseEnter={() => setStackOpen(true)}
            onMouseLeave={() => setStackOpen(false)}
            onFocus={() => setStackOpen(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setStackOpen(false);
              }
            }}
            aria-label="Tratamentos em destaque"
          >
            {STACK_CARDS.map((card, index) => (
              <a
                key={card.id}
                href={card.href}
                className={`home__stack-card home__stack-card--${index}`}
                onClick={(e) => {
                  if (!stackOpen && window.matchMedia("(hover: none)").matches) {
                    e.preventDefault();
                    setStackOpen(true);
                    return;
                  }
                  handleSmoothScroll(e, card.href);
                }}
              >
                <div className="home__stack-card__media">
                  <img
                    src={card.img}
                    alt={card.alt}
                    className="home__stack-card__img"
                  />
                </div>
                <div className="home__stack-card__body">
                  <span className="home__stack-card__eyebrow">{card.eyebrow}</span>
                  <p className="home__stack-card__text">{card.summary}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SESSÃO 2: FOLHA BRANCA ARREDONDADA + EXPANSÃO PARA ABOUT US ─── */}
      <section id="about" className="home__intro section nav--dark">
        <div className="home__intro-stage">
          <div className="home__intro-copy">
            <div className="home__intro-inner home__intro-desktop">
              <h2 className="home__intro-heading">More than seven years</h2>

              <div className="home__intro-spread">
                <div className="home__intro-photo-slot" aria-hidden="true">
                  <img
                    src={ABOUT_FOUNDER_IMG}
                    alt=""
                    className="home__intro-photo-fallback"
                  />
                </div>
                <h2 className="home__intro-heading home__intro-heading--inline">
                  of experience
                </h2>
              </div>

              <h2 className="home__intro-heading">specialising in hair</h2>
              <h2 className="home__intro-heading home__intro-heading--last">
                transformations.
              </h2>
            </div>

            <div className="home__intro-inner home__intro-mobile">
              <h2 className="home__intro-heading">
                More than seven years of experience specialising in hair transformations.
              </h2>
              <div className="home__intro-photo-slot" aria-hidden="true">
                <img
                  src={ABOUT_FOUNDER_IMG}
                  alt=""
                  className="home__intro-photo-fallback"
                />
              </div>
            </div>
          </div>

          {/* Camada da foto que se expande suavemente do slot inline até 100% da tela */}
          <div className="home__intro-expand-layer">
            {/* Camada 1: Fundo de estúdio + fundadora */}
            <img
              src={ABOUT_FOUNDER_IMG}
              alt="Founder of Riviera Beauty — over seven years specialising in hair transformations"
              className="home__intro-expand-img"
            />

            {/* Camada 2 (POR TRÁS da mulher): linhas arquitetônicas sutis + "Welcome to Riviera Beauty" */}
            <div className="home__about-behind">
              <svg
                className="home__about-arcs"
                viewBox="0 0 1440 900"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <circle
                  cx="885"
                  cy="760"
                  r="590"
                  stroke="rgba(255, 247, 240, 0.11)"
                  strokeWidth="1"
                />
                <circle
                  cx="220"
                  cy="930"
                  r="480"
                  stroke="rgba(255, 247, 240, 0.08)"
                  strokeWidth="1"
                />
                <circle
                  cx="1320"
                  cy="940"
                  r="410"
                  stroke="rgba(255, 247, 240, 0.08)"
                  strokeWidth="1"
                />
              </svg>

              <h2 className="home__about-display">
                <span className="home__about-display-line home__about-display-part">
                  Welcome
                </span>
                <span className="home__about-display-line home__about-display-part">
                  to Riviera
                </span>
                <span className="home__about-display-line home__about-display-part">
                  Beauty
                </span>
              </h2>
            </div>

            {/* Camada 3 (NA FRENTE do texto): recorte PNG transparente da fundadora, 100% alinhado */}
            <img
              src={ABOUT_FOUNDER_CUTOUT}
              alt=""
              aria-hidden="true"
              className="home__intro-cutout-img"
            />

            {/* Fusão suave na base da foto com o plano do card de história */}
            <div className="home__about-bottom-fade" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* ─── SESSÃO 3: ABOUT US — CARD EDITORIAL FLUTUANTE (REF. CLINGR) ─── */}
      <section className="home__about-details section nav--light" aria-label="About Riviera Beauty">
        <div className="home__about-card">
          <div className="home__about-card__lead">
            <div className="home__about-card__heading-group">
              <span className="home__about-card__eyebrow">About Us</span>
              <h3 className="home__about-card__title">
                Crafted with
                <br />
                genuine care
              </h3>
            </div>

            <dl className="home__about-card__metrics">
              {ABOUT_METRICS.map((item) => (
                <div key={item.label} className="home__about-card__metric">
                  <dd className="home__about-card__metric-value">{item.value}</dd>
                  <dt className="home__about-card__metric-label">{item.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <div className="home__about-card__col home__about-card__col--primary">
            <p className="home__about-card__text">
              What began in a small home garage has grown into one of Sydney&apos;s leading
              destinations for Nanoplasty and professional hair-smoothing treatments.
            </p>
            <p className="home__about-card__text">
              Today, our highly trained team is known for delivering personalised care, premium
              Brazilian treatments and consistently beautiful results. We are proud to offer our
              exclusive 100% straight result guarantee for Nanoplasty.
            </p>
          </div>

          <div className="home__about-card__divider" aria-hidden="true" />

          <div className="home__about-card__col home__about-card__col--secondary">
            <p className="home__about-card__text">
              With more than 450 five-star Google reviews and recognition among Australia&apos;s
              Top 5 salons, our reputation has been built on trust, expertise and genuine care for
              every client who walks through our doors.
            </p>
            <p className="home__about-card__text home__about-card__text--closing">
              At Riviera Beauty, we don&apos;t simply straighten hair. We help women save time,
              feel confident and fall in love with their hair again.
            </p>
          </div>
        </div>
      </section>
      {/* Barra de rolagem customizada — apenas pill branca em efeito glass */}
      <GlassScrollbar />
    </div>
  );
}
