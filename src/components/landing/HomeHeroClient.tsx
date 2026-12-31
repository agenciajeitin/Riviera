"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";
import { ArrowDown, ArrowRight } from "lucide-react";
import { FRESHA_ALL_SERVICES_URL } from "@/data/landing/freshaLinks";
import { onPageReveal } from "@/lib/animations/preloaderReveal";
import { destroyLenis, initLenis, scrollToSection } from "@/lib/scroll/lenis";
import { RivieraLogoSvg } from "./ui/RivieraLogoSvg";
import { GlassScrollbar } from "./ui/GlassScrollbar";
import { HeroCardsCarousel } from "./ui/HeroCardsCarousel";
import { HeroVideo } from "./ui/HeroVideo";
import { Preloader } from "./ui/Preloader";
import { ServicesConsultationSection } from "./sections/ServicesConsultationSection";
import { ProfessionalsSection } from "./sections/ProfessionalsSection";
import { GoogleReviewsSection } from "./sections/GoogleReviewsSection";
import { GallerySection } from "./sections/GallerySection";
import { FooterSection } from "./sections/FooterSection";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Specialists", href: "#professionals" },
  { label: "Gallery", href: "#gallery" },
];

// Foto editorial da fundadora na Sessão 2 (única camada contínua do slot inline até o retrato centralizado)
const ABOUT_FOUNDER_IMG = "/img/landing/about-founder.webp";
const ABOUT_FOUNDER_CUTOUT = "/img/landing/about-founder-cutout.webp";
// Ponto focal do rosto/olhos no recorte PNG original (frações da imagem)
const ABOUT_FOCAL_X = 0.62;
const ABOUT_FOCAL_Y = 0.21;

// Pilha de cards do canto inferior direito (índice 0 = frente / base)
// Textos com tamanho parecido (45 a 50 letras) para os três cards terem o mesmo número de linhas
const STACK_CARDS = [
  {
    id: "nanoplastia",
    eyebrow: "NANOPLASTIA",
    summary: "Organic smoothing for 100% straight, frizz-free hair.",
    img: "/img/landing/card-nanoplastia.webp",
    alt: "Nanoplastia smoothing ritual",
    href: "#about",
  },
  {
    id: "humidity",
    eyebrow: "HUMIDITY SHIELD",
    summary: "Custom formulas that stay sleek in Sydney's coastal air.",
    img: "/img/landing/card-humidity.webp",
    alt: "Botanical smoothing serum",
    href: "#about",
  },
  {
    id: "routine",
    eyebrow: "EFFORTLESS ROUTINE",
    summary: "Wash, dry naturally and step out with glossy hair.",
    img: "/img/landing/card-routine.webp",
    alt: "Riviera Beauty wellness experience",
    href: "#about",
  },
];

// Fora do componente: quando o navbar muda de estado na rolagem, estas seções não são refeitas junto
const SECTIONS_BELOW = (
  <>
    {/* ─── SESSÃO 3: CONSULTA STEP-BY-STEP DE SERVIÇOS + FRESHA DEEP-LINK ─── */}
    <ServicesConsultationSection />

    {/* ─── SESSÃO 4: NOSSAS PROFISSIONAIS (CLINGR LEFT-SHIFT + CARDS) ─── */}
    <ProfessionalsSection />

    {/* ─── SESSÃO 5: GALERIA (COLUNAS EM MOSAICO + MODO LIVRE) ─── */}
    <GallerySection />

    {/* ─── SESSÃO 6: AVALIAÇÕES DO GOOGLE (CARDS FLUTUANTES + TÍTULO CENTRAL) ─── */}
    <GoogleReviewsSection />

    {/* ─── RODAPÉ: ENDEREÇO, HORÁRIOS E REDES ─── */}
    <FooterSection />
  </>
);

export function HomeHeroClient() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const navLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [activeNav, setActiveNav] = useState("#home");
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, ready: false });
  const [stackOpen, setStackOpen] = useState(false);
  const [navCompact, setNavCompact] = useState(false);
  const [navOnLight, setNavOnLight] = useState(false);
  const [navAway, setNavAway] = useState(false);

  const highlightedNav = hoveredNav ?? activeNav;

  // Atualiza posição e largura da pill escura deslizante no menu (com suporte a fontes carregadas e ResizeObserver)
  useEffect(() => {
    const updateIndicator = () => {
      const linkEl = navLinkRefs.current[highlightedNav];
      if (!linkEl) return;
      setIndicatorStyle({
        left: linkEl.offsetLeft,
        width: linkEl.offsetWidth,
        ready: true,
      });
    };

    updateIndicator();

    const ro =
      typeof ResizeObserver !== "undefined" && navRef.current
        ? new ResizeObserver(updateIndicator)
        : null;
    if (ro && navRef.current) ro.observe(navRef.current);

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) updateIndicator();
      });
    }

    window.addEventListener("resize", updateIndicator, { passive: true });
    return () => {
      cancelled = true;
      ro?.disconnect();
      window.removeEventListener("resize", updateIndicator);
    };
  }, [highlightedNav]);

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

  // Navbar com 2 estados (transparente no Hero | pill glass compacta ao rolar),
  // contraste preciso pela seção atrás do navbar e scroll-spy automático da seção ativa
  useEffect(() => {
    const syncNavState = () => {
      const currentY = window.scrollY;
      setNavCompact(currentY > 30);

      // Detecta qual .section está exatamente atrás do centro do navbar (~38px)
      const navMidY = 38;
      const sections = Array.from(document.querySelectorAll<HTMLElement>(".section"));
      let isLightSurface = false;
      for (let i = sections.length - 1; i >= 0; i--) {
        const rect = sections[i].getBoundingClientRect();
        if (rect.top <= navMidY && rect.bottom >= navMidY) {
          isLightSurface = sections[i].classList.contains("nav--dark");
          break;
        }
      }
      setNavOnLight(isLightSurface);

      // Sai de cena quando o banner final toma a tela e segue oculto até o fim do rodapé
      const footer = document.querySelector<HTMLElement>(".rv-footer");
      setNavAway(
        Boolean(footer) && footer!.getBoundingClientRect().top <= window.innerHeight * 0.3
      );

      // Scroll-spy: atualiza o item ativo conforme a seção visível no terço superior
      const spyLine = window.innerHeight * 0.35;
      let currentSectionHref = "#home";
      for (const link of NAV_LINKS) {
        const id = link.href.slice(1);
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        // Sem item próprio no menu (avaliações), fica marcada a última seção que passou
        if (rect.top <= spyLine) {
          currentSectionHref = link.href;
        }
      }
      setActiveNav(currentSectionHref);
    };

    syncNavState();
    window.addEventListener("scroll", syncNavState, { passive: true });
    window.addEventListener("riviera:nav-sync", syncNavState);
    return () => {
      window.removeEventListener("scroll", syncNavState);
      window.removeEventListener("riviera:nav-sync", syncNavState);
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
    const portraitWrap = root.querySelector<HTMLElement>(".home__about-portrait-wrap");
    const portraitParallax = root.querySelector<HTMLElement>(".home__about-portrait-parallax");
    const portraitImg = root.querySelector<HTMLImageElement>(".home__about-portrait-img");
    const aboutArcs = root.querySelector<HTMLElement>(".home__about-arcs");
    const hViewport = root.querySelector<HTMLElement>(".home__about-h-viewport");
    const hTrack = root.querySelector<HTMLElement>(".home__about-h-track");
    const hPanels = Array.from(root.querySelectorAll<HTMLElement>(".home__about-h-panel"));
    const aboutHeader = root.querySelector<HTMLElement>(".home__about-header");
    const aboutProgressEnter = root.querySelector<HTMLElement>(
      ".home__about-progress-enter"
    );
    const aboutProgressBox = root.querySelector<HTMLElement>(".home__about-progress");
    const aboutProgressFill = root.querySelector<HTMLElement>(
      ".home__about-progress-fill"
    );
    const aboutProgressLabel1 = root.querySelector<HTMLElement>(
      ".home__about-progress-label--1"
    );
    const aboutProgressLabel2 = root.querySelector<HTMLElement>(
      ".home__about-progress-label--2"
    );
    const aboutDisplayParts = root.querySelectorAll<HTMLElement>(".home__about-display-part");
    const storyBlurEls = Array.from(root.querySelectorAll<HTMLElement>(".home__story-blur-text"));
    const storySplits: SplitType[] = [];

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
      if (!introStage || !portraitImg) {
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

      // Mede a posição real do recorte PNG no estado final (sem transformações de animação ou scroll lateral)
      const prevTrackTransform = hTrack ? hTrack.style.transform : "";
      const prevWrapTransform = portraitWrap ? portraitWrap.style.transform : "";
      const prevParallaxTransform = portraitParallax ? portraitParallax.style.transform : "";
      if (hTrack) hTrack.style.transform = "none";
      if (portraitWrap) portraitWrap.style.transform = "none";
      if (portraitParallax) portraitParallax.style.transform = "none";

      const imgRect = portraitImg.getBoundingClientRect();

      if (hTrack) hTrack.style.transform = prevTrackTransform;
      if (portraitWrap) portraitWrap.style.transform = prevWrapTransform;
      if (portraitParallax) portraitParallax.style.transform = prevParallaxTransform;

      const faceX = imgRect.left - stageRect.left + imgRect.width * ABOUT_FOCAL_X;
      const faceY = imgRect.top - stageRect.top + imgRect.height * ABOUT_FOCAL_Y;

      const slotCenterX = slotLeft + slotW / 2;
      const slotCenterY = slotTop + slotH / 2;

      // Escala inicial mais fechada para dar foco editorial direto no rosto dentro do quadro arredondado
      const scale0 = Math.min(0.85, Math.max(0.36, (slotH * 4.45) / Math.max(1, imgRect.height)));
      const x0 = slotCenterX - faceX * scale0;
      const y0 = slotCenterY - faceY * scale0;

      return {
        slotTop,
        slotRight,
        slotBottom,
        slotLeft,
        slotRadius,
        x0,
        y0,
        scale0,
      };
    };

    // Entrada do Hero espera o preloader revelar a página
    let stopWaitingReveal = () => {};

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: "power3.out", duration: 0.9 },
      });

      tl.from(".home__top", { y: -16, opacity: 0, duration: 0.7 }, 0)
        .from(".home__title", { y: 28, opacity: 0, duration: 0.85 }, 0.14)
        .from(".home__subtitle", { y: 20, opacity: 0, duration: 0.75 }, 0.26)
        .from(".home__bottom", { y: 20, opacity: 0, duration: 0.8 }, 0.36);

      stopWaitingReveal = onPageReveal(() => tl.play());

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

      // Expansão contínua de UMA ÚNICA camada do retrato (do slot inline direto para o centro ampliado)
      if (introSection && introStage && introCopy && expandLayer && portraitWrap && portraitImg) {
        introStage.classList.add("is-expand-ready");
        portraitWrap.style.transformOrigin = "0 0";

        let metrics = computeExpandMetrics();
        const expandState = { p: 0 };

        const applyExpandFrame = () => {
          const p = Math.min(1, Math.max(0, expandState.p));
          const inv = 1 - p;

          const top = metrics.slotTop * inv;
          const right = metrics.slotRight * inv;
          const bottom = metrics.slotBottom * inv;
          const left = metrics.slotLeft * inv;
          const radius = metrics.slotRadius * inv;

          const scale = metrics.scale0 + (1 - metrics.scale0) * p;
          const x = metrics.x0 * inv;
          const y = metrics.y0 * inv;

          expandLayer.style.clipPath = `inset(${top.toFixed(2)}px ${right.toFixed(2)}px ${bottom.toFixed(2)}px ${left.toFixed(2)}px round ${radius.toFixed(2)}px)`;
          portraitWrap.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
        };

        const measureMetricsUnscaled = () => {
          const prevCopyTransform = introCopy.style.transform;
          introCopy.style.transform = "none";
          metrics = computeExpandMetrics();
          introCopy.style.transform = prevCopyTransform;
        };

        // Posiciona o frame inicial imediatamente e recalcula caso o PNG ainda esteja carregando
        applyExpandFrame();
        const onPortraitLoad = () => {
          measureMetricsUnscaled();
          applyExpandFrame();
        };
        if (!portraitImg.complete) {
          portraitImg.addEventListener("load", onPortraitLoad, { once: true });
        }

        // Estado inicial das camadas internas:
        // - Animação de entrada aplicada exclusivamente ao título + selo Top 5
        // - O retrato da mulher é contínuo (sem fade/pop-in)
        if (aboutArcs) {
          gsap.set(aboutArcs, { opacity: 0, scale: 0.98, yPercent: 3 });
        }
        if (aboutHeader) {
          gsap.set(aboutHeader, { y: "0vh" });
        }
        if (aboutProgressEnter) {
          gsap.set(aboutProgressEnter, {
            opacity: 0,
            y: 14,
            filter: "blur(10px)",
          });
        }
        if (aboutDisplayParts.length > 0) {
          aboutDisplayParts.forEach((el, idx) => {
            const isLast = idx === aboutDisplayParts.length - 1;
            gsap.set(el, {
              opacity: 0,
              y: isLast ? 44 : 26 + idx * 6,
              filter: isLast ? "blur(14px)" : `blur(${6 + idx * 3}px)`,
            });
          });
        }

        // 1) Animações comprometidas separadas (abrir cadenciado / fechar imediato)
        let stateTl: gsap.core.Timeline | null = null;

        const playOpen = (instant = false) => {
          stateTl?.kill();
          introSection.classList.add("nav--light");
          introSection.classList.remove("nav--dark");
          window.dispatchEvent(new Event("riviera:nav-sync"));

          if (instant) {
            expandState.p = 1;
            applyExpandFrame();
            gsap.set(introCopy, { opacity: 0, scale: 0.96 });
            if (aboutArcs) gsap.set(aboutArcs, { opacity: 1 });
            if (aboutProgressEnter) {
              gsap.set(aboutProgressEnter, { opacity: 1, y: 0, filter: "blur(0px)" });
            }
            if (aboutDisplayParts.length > 0) {
              gsap.set(aboutDisplayParts, { opacity: 1, y: 0, filter: "blur(0px)" });
            }
            return;
          }

          const tl = gsap.timeline();
          stateTl = tl;

          // A própria mulher desliza e cresce continuamente do slot inline para o centro ampliado
          tl.to(
            expandState,
            {
              p: 1,
              duration: 0.9,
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
              duration: 0.34,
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
              0.4
            );
          }

          // Animação de entrada EXCLUSIVA no selo Top 5 + título "Welcome to / Riviera Beauty"
          if (aboutDisplayParts.length > 0) {
            aboutDisplayParts.forEach((el, idx) => {
              const isLast = idx === aboutDisplayParts.length - 1;
              tl.to(
                el,
                {
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                  duration: isLast ? 1.05 : 0.82 + idx * 0.08,
                  ease: isLast ? "power2.out" : "power3.out",
                },
                0.42 + idx * 0.14
              );
            });
          }

          if (aboutProgressEnter) {
            tl.to(
              aboutProgressEnter,
              {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 0.72,
                ease: "power3.out",
                clearProps: "filter",
              },
              0.62
            );
          }
        };

        const playClose = () => {
          stateTl?.kill();
          introSection.classList.remove("nav--light");
          introSection.classList.add("nav--dark");
          window.dispatchEvent(new Event("riviera:nav-sync"));

          const tl = gsap.timeline();
          stateTl = tl;

          tl.to(
            expandState,
            {
              p: 0,
              duration: 0.62,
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

          if (aboutProgressEnter) {
            tl.to(
              aboutProgressEnter,
              {
                opacity: 0,
                y: 12,
                filter: "blur(8px)",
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
                  y: isLast ? 38 : 24 + idx * 4,
                  filter: isLast ? "blur(12px)" : "blur(8px)",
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
            0.16
          );
        };

        // No celular um deslize com impulso percorre muito mais tela do que uma rolagem de mouse
        const isPhone = () => window.matchMedia("(max-width: 767px)").matches;

        const openTrigger = ScrollTrigger.create({
          trigger: introSection,
          start: () => (isPhone() ? "top -45%" : "top -28%"),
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

        // 2) Rolagem em fases cadenciadas (3 rolagens na barra do Welcome -> deslize lateral -> 3 rolagens na barra dos textos -> blur/fade-out -> Serviços):
        const panelShiftCount = Math.max(1, hPanels.length - 1);
        const painters: (() => void)[] = [];
        const horizontalTl = gsap.timeline({ paused: true });

        // Ritmo da rolagem. No celular a parte da Roberta (até 0.28 da timeline) ocupa 45% do percurso
        // e o deslize lateral termina (0.6) em 64%; no desktop segue linear
        const pace = (p: number) => {
          if (!isPhone()) return p;
          if (p <= 0.45) return (p / 0.45) * 0.28;
          if (p <= 0.64) return 0.28 + ((p - 0.45) / 0.19) * 0.32;
          return 0.6 + ((p - 0.64) / 0.36) * 0.4;
        };

        if (aboutArcs) {
          horizontalTl.to(
            aboutArcs,
            {
              scale: 1.07,
              xPercent: -6,
              yPercent: -3,
              ease: "none",
              duration: 1,
            },
            0
          );
        }

        if (aboutHeader) {
          horizontalTl.fromTo(
            aboutHeader,
            { y: "0vh" },
            {
              y: "-2.8vh",
              ease: "none",
              duration: 0.28,
            },
            0
          );
        }

        if (portraitParallax) {
          horizontalTl
            .fromTo(
              portraitParallax,
              { y: "1.5vh", scale: 1 },
              {
                y: "-1.8vh",
                scale: 1.028,
                ease: "none",
                duration: 0.28,
              },
              0
            )
            .to(
              portraitParallax,
              {
                xPercent: -8,
                ease: "none",
                duration: 0.34,
              },
              0.28
            );
        }

        // Por transform: a GPU só move o painel pronto, sem redesenhar a cada quadro
        if (hViewport && hTrack && panelShiftCount > 0) {
          const scrollState = { x: 0 };
          const applyTrack = () => {
            hTrack.style.transform = `translate3d(${(-scrollState.x).toFixed(2)}px, 0, 0)`;
          };
          painters.push(applyTrack);
          horizontalTl.fromTo(
            scrollState,
            { x: 0 },
            {
              x: () => hViewport.clientWidth * panelShiftCount,
              ease: "none",
              duration: 0.32,
              onUpdate: applyTrack,
            },
            0.28
          );
        }

        // Mesma animação de entrada do "Welcome to / Riviera Beauty" nas 3 linhas do título do Slide 2
        const storyTitleLines = Array.from(
          root.querySelectorAll<HTMLElement>(".home__story-title-line")
        );
        storyTitleLines.forEach((lineEl, idx) => {
          const isLast = idx === storyTitleLines.length - 1;
          horizontalTl.fromTo(
            lineEl,
            {
              opacity: 0,
              y: isLast ? 34 : 22 + idx * 5,
              filter: isLast ? "blur(12px)" : "blur(8px)",
            },
            {
              opacity: 1,
              y: 0,
              filter: "none",
              ease: "power2.out",
              duration: 0.14,
            },
            0.38 + idx * 0.04
          );
        });

        // Textos nítidos palavra por palavra, 100% legíveis ao travar o Slide 2 (t = 0.60).
        // Por palavra (e não por letra) são cerca de 6x menos camadas de blur na tela.
        const storyWords: HTMLElement[] = [];
        storyBlurEls.forEach((el) => {
          // Parágrafo oculto no celular não entra na contagem da animação
          if (el.offsetWidth === 0) return;
          const split = new SplitType(el, { types: ["words"] });
          storySplits.push(split);
          if (split.words) storyWords.push(...split.words);
        });

        if (storyWords.length > 0) {
          const blurState = { p: 0 };
          const waveWidth = 0.22;
          const lastIndex = Math.max(1, storyWords.length - 1);
          const applied: number[] = new Array(storyWords.length).fill(-1);

          const applyStoryBlur = () => {
            const p = Math.min(1, Math.max(0, blurState.p));
            storyWords.forEach((word, i) => {
              const startAt = (i / lastIndex) * (1 - waveWidth);
              const local = Math.min(1, Math.max(0, (p - startAt) / waveWidth));
              // Só escreve em quem mudou desde o último quadro
              if (applied[i] === local) return;
              applied[i] = local;
              word.style.opacity = local.toFixed(3);
              word.style.filter =
                local <= 0 || local >= 1 ? "none" : `blur(${((1 - local) * 8).toFixed(1)}px)`;
            });
          };

          applyStoryBlur();
          painters.push(applyStoryBlur);
          horizontalTl.fromTo(
            blurState,
            { p: 0 },
            {
              p: 1,
              ease: "none",
              duration: 0.26,
              onUpdate: applyStoryBlur,
            },
            0.34
          );
        }

        // Controle determinístico da barrinha inferior esquerda (3 rolagens -> deslize -> 3 rolagens -> blur fade-out)
        if (aboutProgressBox && aboutProgressFill) {
          const barState = { p: 0 };
          const applyAboutBar = () => {
            const t = Math.min(1, Math.max(0, barState.p));

            if (t <= 0.28) {
              const fill = t / 0.28;
              aboutProgressFill.style.transform = `scaleX(${fill.toFixed(4)})`;
              aboutProgressBox.style.opacity = "1";
              aboutProgressBox.style.filter = "none";
              aboutProgressBox.style.transform = "translate3d(0, 0, 0)";
              if (aboutProgressLabel1) {
                aboutProgressLabel1.style.opacity = "1";
                aboutProgressLabel1.style.filter = "none";
              }
              if (aboutProgressLabel2) {
                aboutProgressLabel2.style.opacity = "0";
                aboutProgressLabel2.style.filter = "blur(6px)";
              }
            } else if (t < 0.6) {
              const u = (t - 0.28) / (0.6 - 0.28);
              const resetFill = u < 0.35 ? 1 - u / 0.35 : 0;
              aboutProgressFill.style.transform = `scaleX(${Math.max(0, resetFill).toFixed(4)})`;
              aboutProgressBox.style.opacity = "1";
              aboutProgressBox.style.filter = "none";
              aboutProgressBox.style.transform = "translate3d(0, 0, 0)";

              const l1 = Math.max(0, 1 - u * 2.4);
              const l2 = Math.min(1, Math.max(0, (u - 0.45) * 2.2));
              if (aboutProgressLabel1) {
                aboutProgressLabel1.style.opacity = l1.toFixed(3);
                aboutProgressLabel1.style.filter =
                  l1 < 0.99 ? `blur(${((1 - l1) * 6).toFixed(2)}px)` : "none";
              }
              if (aboutProgressLabel2) {
                aboutProgressLabel2.style.opacity = l2.toFixed(3);
                aboutProgressLabel2.style.filter =
                  l2 < 0.99 ? `blur(${((1 - l2) * 6).toFixed(2)}px)` : "none";
              }
            } else if (t <= 0.88) {
              const fill = (t - 0.6) / 0.28;
              aboutProgressFill.style.transform = `scaleX(${fill.toFixed(4)})`;
              aboutProgressBox.style.opacity = "1";
              aboutProgressBox.style.filter = "none";
              aboutProgressBox.style.transform = "translate3d(0, 0, 0)";
              if (aboutProgressLabel1) {
                aboutProgressLabel1.style.opacity = "0";
                aboutProgressLabel1.style.filter = "blur(6px)";
              }
              if (aboutProgressLabel2) {
                aboutProgressLabel2.style.opacity = "1";
                aboutProgressLabel2.style.filter = "none";
              }
            } else {
              // Ao completar a barra nos textos, some com efeito blur + perda de opacidade antes de ir para Serviços
              const exit = Math.min(1, (t - 0.88) / 0.1);
              const eased = exit * exit * (3 - 2 * exit);
              aboutProgressFill.style.transform = "scaleX(1)";
              aboutProgressBox.style.opacity = (1 - eased).toFixed(3);
              aboutProgressBox.style.filter = `blur(${(eased * 12).toFixed(2)}px)`;
              aboutProgressBox.style.transform = `translate3d(0, ${(eased * 10).toFixed(2)}px, 0)`;
              if (aboutProgressLabel1) {
                aboutProgressLabel1.style.opacity = "0";
              }
              if (aboutProgressLabel2) {
                aboutProgressLabel2.style.opacity = "1";
                aboutProgressLabel2.style.filter = "none";
              }
            }
          };

          applyAboutBar();
          painters.push(applyAboutBar);
          horizontalTl.fromTo(
            barState,
            { p: 0 },
            {
              p: 1,
              ease: "none",
              duration: 1,
              onUpdate: applyAboutBar,
            },
            0
          );
        }

        gsap.fromTo(
          horizontalTl,
          { progress: 0 },
          {
            progress: 1,
            duration: 1,
            ease: pace,
            scrollTrigger: {
              trigger: introSection,
              start: () => (isPhone() ? "top -47%" : "top -30%"),
              end: "bottom bottom",
              scrub: 0.35,
              // Página recarregada já rolada: o GSAP posiciona a timeline sem chamar os onUpdate,
              // então redesenha aqui o que depende deles (painel lateral, textos e barrinha)
              onRefresh: (self) => {
                self.getTween()?.kill();
                // Volta ao zero antes de recalcular: as medidas dependem da largura da tela
                horizontalTl.progress(0).invalidate();
                self.animation?.progress(self.progress);
                horizontalTl.progress(pace(self.progress));
                painters.forEach((paint) => paint());
              },
            },
          }
        );

        return () => {
          stateTl?.kill();
          portraitImg.removeEventListener("load", onPortraitLoad);
        };
      }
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
      storySplits.forEach((s) => s.revert());
      introStage?.classList.remove("is-expand-ready");
      introSection?.classList.remove("nav--light");
      introSection?.classList.add("nav--dark");
      if (expandLayer) expandLayer.style.clipPath = "";
      if (hTrack) hTrack.style.transform = "";
      if (portraitWrap) {
        portraitWrap.style.transform = "";
        portraitWrap.style.transformOrigin = "";
      }
      stopWaitingReveal();
      ctx.revert();
    };
  }, []);

  // Deixa as fotos grandes prontas logo após o preloader, para não travar quando a rolagem chega nelas
  useEffect(
    () =>
      onPageReveal(() => {
        window.setTimeout(() => {
          document
            .querySelectorAll<HTMLImageElement>(
              ".home__about-portrait-img, .rv-services-stage__portrait"
            )
            .forEach((img) => img.decode().catch(() => {}));
        }, 1600);
      }),
    []
  );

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
      <Preloader />

      {/* ─── TOPO FIXO: sempre pill glass (escala real no topo/subindo, reduzida descendo) ─── */}
      <header
        className={`home__top${navCompact ? " is-compact" : ""}${
          navOnLight ? " is-on-light" : ""
        }${navAway ? " is-away" : ""}`}
      >
        <div className="home__top-inner">
          <Link
            href="#home"
            className="home__logo"
            aria-label="Riviera Beauty — Home"
            onClick={(e) => handleSmoothScroll(e, "#home")}
          >
            <RivieraLogoSvg className="home__logo-svg" />
          </Link>

          <nav
            ref={navRef}
            className="home__nav desktop__content"
            aria-label="Main navigation"
            onMouseLeave={() => setHoveredNav(null)}
          >
            <span
              className="home__nav__indicator"
              aria-hidden="true"
              style={{
                width: `${indicatorStyle.width}px`,
                transform: `translate3d(${indicatorStyle.left}px, 0, 0)`,
                opacity: indicatorStyle.ready ? 1 : 0,
              }}
            />
            {NAV_LINKS.map((link) => {
              const isHighlighted = highlightedNav === link.href;
              const isCurrent = activeNav === link.href;
              return (
                <a
                  key={link.label}
                  ref={(el) => {
                    navLinkRefs.current[link.href] = el;
                  }}
                  href={link.href}
                  onMouseEnter={() => setHoveredNav(link.href)}
                  onFocus={() => setHoveredNav(link.href)}
                  onBlur={() => setHoveredNav(null)}
                  onClick={(e) => handleSmoothScroll(e, link.href)}
                  className={isHighlighted ? "home__nav__link is-active" : "home__nav__link"}
                  aria-current={isCurrent ? "page" : undefined}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="home__top-actions">
            <a
              href={FRESHA_ALL_SERVICES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="home__cta"
              title="Book your appointment on Fresha"
            >
              <span>Book Appointment</span>
              <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {/* ─── SESSÃO 1: HERO ─── */}
      <section className="home__hero section nav--light" id="home">
        <HeroVideo />
        <div aria-hidden="true" className="home__overlay" />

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
            >
              Personalised Nanoplastia and smoothing treatments built
            </span>{" "}
            <span
              className="home__subtitle-line"
            >
              for Sydney&apos;s coastal humidity and full calendars.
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

          <HeroCardsCarousel
            cards={STACK_CARDS}
            label="Featured treatments"
            align="start"
            onSelect={handleSmoothScroll}
          />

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

            {/* Celular: mesma composição do desktop, em linhas de larguras próximas */}
            <h2 className="home__intro-inner home__intro-mobile">
              <span className="home__intro-heading">More than </span>
              <span className="home__intro-heading">seven years of </span>
              <span className="home__intro-spread">
                <span className="home__intro-photo-slot" aria-hidden="true">
                  <img
                    src={ABOUT_FOUNDER_IMG}
                    alt=""
                    className="home__intro-photo-fallback"
                  />
                </span>
                <span className="home__intro-heading">experience </span>
              </span>
              <span className="home__intro-heading">specialising in hair </span>
              <span className="home__intro-heading">transformations.</span>
            </h2>
          </div>

          {/* Só no celular: avisa que a seção continua; some quando a foto se expande */}
          <div className="home__intro-cue" aria-hidden="true">
            <span>Keep scrolling</span>
            <ArrowDown size={16} />
          </div>

          {/* Camada única que se expande continuamente do slot inline até 100% da tela e desliza lateralmente */}
          <div className="home__intro-expand-layer">
            {/* Camada 0 (FIXA): Estúdio limpo + círculos em linha contínuos durante toda a rolagem lateral */}
            <div className="home__about-studio-bg" aria-hidden="true" />

            <svg
              className="home__about-arcs"
              viewBox="0 0 1440 900"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <circle
                cx="720"
                cy="740"
                r="580"
                stroke="rgba(255, 247, 240, 0.11)"
                strokeWidth="1"
              />
              <circle
                cx="220"
                cy="900"
                r="460"
                stroke="rgba(255, 247, 240, 0.08)"
                strokeWidth="1"
              />
              <circle
                cx="1220"
                cy="900"
                r="460"
                stroke="rgba(255, 247, 240, 0.08)"
                strokeWidth="1"
              />
            </svg>

            {/* Viewport + trilha de rolagem lateral */}
            <div className="home__about-h-viewport">
              <div className="home__about-h-track">
              {/* Painel 1: Selo Top 5 + "Welcome to / Riviera Beauty" + Retrato da fundadora */}
              <div className="home__about-h-panel home__about-h-panel--welcome">
                <div className="home__about-behind">
                  <div className="home__about-header">
                    <span className="home__about-badge home__about-display-part">
                      Top 5 Salons in Australia
                    </span>
                    <h2 className="home__about-display">
                      <span className="home__about-display-line home__about-display-part">
                        Welcome to
                      </span>
                      <span className="home__about-display-line home__about-display-part">
                        Riviera Beauty
                      </span>
                    </h2>
                  </div>
                </div>

                {/* Camada na frente do texto: retrato centralizado */}
                <div className="home__about-portrait-wrap">
                  <div className="home__about-portrait-parallax">
                    <img
                      src={ABOUT_FOUNDER_CUTOUT}
                      alt="Founder of Riviera Beauty — over seven years specialising in hair transformations"
                      className="home__about-portrait-img"
                      decoding="async"
                    />
                  </div>
                </div>
              </div>

              {/* Painel 2: Título em 3 linhas à esquerda + textos juntos à direita (sem linhas divisórias) */}
              <div
                className="home__about-h-panel home__about-h-panel--story"
                aria-label="About Riviera Beauty"
              >
                <div className="home__story-layout">
                  <div className="home__story-header">
                    <h3 className="home__story-title">
                      <span className="home__story-title-line">Crafted with</span>
                      <span className="home__story-title-line">genuine care</span>
                      <span className="home__story-title-line">every visit.</span>
                    </h3>
                  </div>

                  <div className="home__story-body">
                    <p className="home__story-text home__story-blur-text">
                      What began in a small home garage has grown into one of Sydney&apos;s leading
                      destinations for Nanoplasty and professional hair-smoothing treatments, today,
                      our highly trained team is known for delivering personalised care, premium
                      Brazilian treatments and consistently beautiful results. We are proud to offer
                      our exclusive 100% straight result guarantee for Nanoplasty.
                    </p>
                    <p className="home__story-text home__story-text--proof home__story-blur-text">
                      With more than 450 five-star Google reviews and recognition among
                      Australia&apos;s Top 5 salons, our reputation has been built on trust,
                      expertise and genuine care for every client who walks through our doors.
                    </p>
                    <p className="home__story-text home__story-text--closing home__story-blur-text">
                      At Riviera Beauty, we don&apos;t simply straighten hair. We help women save
                      time, feel confident and fall in love with their hair again.
                    </p>
                  </div>
                </div>
              </div>
              </div>
            </div>

            {/* Barrinha de carregamento no canto inferior esquerdo — 3 rolagens por etapa, some com blur antes de Serviços */}
            <div className="home__about-progress-enter" aria-hidden="true">
              <div className="home__about-progress">
                <div className="home__about-progress-meta">
                  <span className="home__about-progress-labels">
                    <span className="home__about-progress-label home__about-progress-label--1">
                      01 · Welcome
                    </span>
                    <span className="home__about-progress-label home__about-progress-label--2">
                      02 · Our Story
                    </span>
                  </span>
                  <span className="home__about-progress-cue">Scroll</span>
                </div>
                <div className="home__about-progress-track">
                  <div className="home__about-progress-fill" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {SECTIONS_BELOW}

      {/* Barra de rolagem customizada — apenas pill branca em efeito glass */}
      <GlassScrollbar />
    </div>
  );
}
