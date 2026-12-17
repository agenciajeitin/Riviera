"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowDown, ArrowRight } from "lucide-react";
import { RivieraLogoSvg } from "./icons/RivieraLogoSvg";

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
    href: "#services",
  },
  {
    id: "humidity",
    eyebrow: "HUMIDITY SHIELD",
    summary: "Custom formulas built to hold sleekness through Sydney's coastal air.",
    img: "/img/cosmetic-oil-transparent-bottle-with-stone-2-1-a9599a.png",
    alt: "Botanical smoothing serum",
    href: "#services",
  },
  {
    id: "routine",
    eyebrow: "EFFORTLESS ROUTINE",
    summary: "Wash, dry naturally, and step out with glossy, salon-smooth hair.",
    img: "/img/woman-getting-back-massage-from-masseur-1-1-1-a95998.png",
    alt: "Riviera Beauty wellness experience",
    href: "#services",
  },
];

export function HomeHeroClient() {
  const heroRef = useRef<HTMLElement | null>(null);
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

  // Coreografia de entrada sutil reaproveitando GSAP da estrutura de referência
  useEffect(() => {
    if (!heroRef.current) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out", duration: 0.9 },
      });

      tl.from(".home__top", { y: -16, opacity: 0, duration: 0.7 }, 0)
        .from(".home__title", { y: 28, opacity: 0, duration: 0.85 }, 0.14)
        .from(".home__subtitle", { y: 20, opacity: 0, duration: 0.75 }, 0.26)
        .from(".home__bottom", { y: 20, opacity: 0, duration: 0.8 }, 0.36);
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={heroRef} className="home__hero section nav--light" id="home">
      {/* Foto de fundo + scrim direcional para contraste editorial */}
      <img src={HERO_BG} alt="" aria-hidden="true" className="home__bg" />
      <div aria-hidden="true" className="home__overlay" />

      {/* ─── TOPO: logo | menu em pill | CTA (abre site referência em nova janela) ─── */}
      <header className="home__top">
        <Link
          href="#home"
          className="home__logo"
          aria-label="Riviera Beauty — Home"
          onClick={() => setActiveNav("#home")}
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
                onClick={() => setActiveNav(link.href)}
                className={isActive ? "home__nav__link is-active" : "home__nav__link"}
                aria-current={isActive ? "page" : undefined}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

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
      </header>

      {/* ─── MEIO: título display + subtítulo centralizados verticalmente ─── */}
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

      {/* ─── FUNDO: pill scroll to discover (esq.) | pilha de cards expansível (dir.) ─── */}
      <div className="home__bottom">
        <a href="#services" className="home__scroll-pill">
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
                }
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
    </main>
  );
}
