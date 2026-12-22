"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, Type } from "lucide-react";
import { SITE_ASSETS } from "@/data/kalmData";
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

  // Coreografia de entrada do Hero + revelação da Sessão 2 (GSAP + ScrollTrigger)
  useEffect(() => {
    if (!pageRef.current) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out", duration: 0.9 },
      });

      tl.from(".home__top", { y: -16, opacity: 0, duration: 0.7 }, 0)
        .from(".home__title", { y: 28, opacity: 0, duration: 0.85 }, 0.14)
        .from(".home__subtitle", { y: 20, opacity: 0, duration: 0.75 }, 0.26)
        .from(".home__bottom", { y: 20, opacity: 0, duration: 0.8 }, 0.36);

      // Revelação editorial da Sessão 2 ao subir sobre o Hero
      const introTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".home__intro",
          start: "top 72%",
          once: true,
        },
      });

      introTl
        .from(".home__intro-heading", {
          y: 42,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
        })
        .fromTo(
          ".home__intro-photo",
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            duration: 1.15,
            ease: "power2.inOut",
          },
          0.18
        );
    }, pageRef);

    return () => ctx.revert();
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

      {/* ─── SESSÃO 2: FOLHA BRANCA ARREDONDADA SUBINDO SOBRE O HERO ─── */}
      <section id="about" className="home__intro section nav--dark">
        <div className="home__intro-inner home__intro-desktop">
          <h2 className="home__intro-heading">More than seven years</h2>

          <div className="home__intro-spread">
            <img
              src={SITE_ASSETS.aboutSpreadPhoto}
              loading="lazy"
              alt="Riviera Beauty hair transformation atmosphere"
              className="home__intro-photo"
            />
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
          <img
            src={SITE_ASSETS.aboutSpreadPhoto}
            loading="lazy"
            alt="Riviera Beauty hair transformation atmosphere"
            className="home__intro-photo"
          />
        </div>
      </section>
      {/* Barra de rolagem customizada — apenas pill branca em efeito glass */}
      <GlassScrollbar />
    </div>
  );
}
