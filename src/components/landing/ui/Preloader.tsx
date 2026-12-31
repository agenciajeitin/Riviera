"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { hasPreloaderRevealed, revealPage } from "@/lib/animations/preloaderReveal";
import { RivieraLogoSvg } from "./RivieraLogoSvg";
import { HERO_POSTER } from "./HeroVideo";
import "@/styles/landing/preloader.css";

// Quanto do vídeo precisa estar carregado à frente para ele não travar depois de abrir
const BUFFER_AHEAD_S = 4;
// Último recurso: conexão que caiu no meio do carregamento
const STALLED_MS = 30000;
const HOLD_MAX_MS = 10000;
const FONTS_MAX_WAIT_MS = 4000;
const LOADING_CLASS = "rv-preloading";

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/*
  Carrega o vídeo e só resolve quando ele já tocou e tem folga à frente.
  O primeiro play é o que faz o celular começar a baixar; se ainda não houver folga,
  pausa (a imagem estática cobre) até juntar o suficiente e então toca de vez.
  Também libera se o vídeo falhar ou se o aparelho bloquear a reprodução
  (ex.: iPhone em economia de energia), porque aí ele nunca começaria.
*/
function startHeroVideo(video: HTMLVideoElement): Promise<"ready" | "unavailable"> {
  return new Promise((resolve) => {
    const events = ["timeupdate", "progress", "canplaythrough", "error"];

    let holding = false;
    let holdTimer = 0;

    let ready = false;

    const release = () => {
      holding = false;
      ready = true;
      window.clearTimeout(holdTimer);
      video.play().catch(() => settle("unavailable"));
    };

    const settle = (result: "ready" | "unavailable") => {
      events.forEach((name) => video.removeEventListener(name, check));
      window.clearTimeout(stalled);
      window.clearTimeout(holdTimer);
      resolve(result);
    };

    const check = () => {
      if (video.error) {
        settle("unavailable");
        return;
      }
      if (video.currentTime <= 0.05) return;
      const { buffered } = video;
      const loadedUntil = buffered.length ? buffered.end(buffered.length - 1) : 0;
      const enough =
        video.readyState >= 4 || loadedUntil - video.currentTime >= BUFFER_AHEAD_S;

      if (holding) {
        if (enough) release();
      } else if (ready || enough) {
        settle("ready");
      } else {
        holding = true;
        video.pause();
        // Alguns celulares param de baixar em pausa: depois desse tempo, segue tocando
        holdTimer = window.setTimeout(release, HOLD_MAX_MS);
      }
    };

    const stalled = window.setTimeout(() => settle("unavailable"), STALLED_MS);
    events.forEach((name) => video.addEventListener(name, check));

    video.muted = true;
    video.play().catch((error: DOMException) => {
      if (error.name === "NotAllowedError" || error.name === "NotSupportedError") {
        settle("unavailable");
      }
    });
    check();
  });
}

/*
  Preloader: primeiro quadro do vídeo atrás de um vidro fosco + logo sendo escrita.
  A imagem estática (igual ao primeiro quadro) cobre enquanto o vídeo carrega.
  Na saída, o vídeo começa do início, o vidro perde o desfoque e a logo voa até o navbar.
*/
export function Preloader() {
  // Aparece só no carregamento da página, não ao voltar de outra rota
  const [active, setActive] = useState(() => !hasPreloaderRevealed());
  const rootRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const glassRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const frame = frameRef.current;
    const glass = glassRef.current;
    const logo = logoRef.current;
    if (!active || !root || !frame || !glass || !logo) return;

    const html = document.documentElement;
    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;
    let pulse: gsap.core.Tween | null = null;

    const video = document.querySelector<HTMLVideoElement>("video.home__bg");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    html.classList.add(LOADING_CLASS);
    // JavaScript no controle: desliga a saída automática de segurança do CSS
    root.classList.add("is-running");

    const finish = () => {
      html.classList.remove(LOADING_CLASS);
      setActive(false);
    };

    const playExit = () => {
      pulse?.kill();
      gsap.to(logo.firstElementChild, { opacity: 1, duration: 0.3 });
      if (reduced) {
        revealPage();
        html.classList.remove(LOADING_CLASS);
        tl = gsap.timeline({ onComplete: finish }).to(root, { opacity: 0, duration: 0.4 });
        return;
      }

      const target = document.querySelector<SVGElement>(".home__logo-svg");
      const from = logo.getBoundingClientRect();
      const to = target?.getBoundingClientRect();

      root.classList.add("is-leaving");
      video?.play().catch(() => {});
      tl = gsap.timeline({ onComplete: finish });

      // O desfoque diminui de verdade (em vez de o vidro sumir por transparência)
      tl.to(glass, { "--rv-glass-blur": "0px", duration: 1.5, ease: "power2.inOut" }, 0)
        .to(glass, { opacity: 0, duration: 0.7, ease: "power1.inOut" }, 0.8)
        .to(frame, { autoAlpha: 0, duration: 0.35, ease: "none" }, 0.05)
        .call(revealPage, undefined, 0.7);
      if (target && to && to.width > 0) {
        // O navbar ainda está deslocado pela animação de entrada: desconta esse y
        const navY = Number(gsap.getProperty(".home__top", "y")) || 0;
        tl.to(
          logo,
          {
            x: to.left - from.left,
            y: to.top - navY - from.top,
            scale: to.width / from.width,
            color: window.getComputedStyle(target).color,
            duration: 1.3,
            ease: "power3.inOut",
          },
          0.15
        );
      } else {
        tl.to(logo, { opacity: 0, duration: 0.5 }, 0.2);
      }
      // Pouso: a logo real do navbar assume na mesma posição
      tl.to({}, { duration: 0.05 }, 1.5);
    };

    const run = async () => {
      const writing = logo
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished.catch(() => undefined));
      const videoReady =
        reduced || !video
          ? null
          : startHeroVideo(video).then((result) => {
              // Volta ao início e espera: a revelação começa sempre na primeira cena, sem corte no meio
              if (cancelled || result !== "ready") return;
              video.pause();
              video.currentTime = 0;
            });
      const fontsReady = Promise.race([document.fonts.ready, wait(FONTS_MAX_WAIT_MS)]);

      await Promise.all(writing);
      if (cancelled) return;
      // Se o vídeo ainda não chegou, a logo pulsa de leve enquanto espera
      if (!reduced) {
        pulse = gsap.to(logo.firstElementChild, {
          opacity: 0.45,
          duration: 1.1,
          delay: 0.5,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      }
      await Promise.all([fontsReady, videoReady]);
      if (!reduced) await wait(250);
      if (!cancelled) playExit();
    };
    run();

    return () => {
      cancelled = true;
      tl?.kill();
      pulse?.kill();
      gsap.killTweensOf(frame);
      html.classList.remove(LOADING_CLASS);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div ref={rootRef} className="rv-preloader" role="status" aria-label="Loading" data-lenis-prevent>
      <noscript>
        <style>{".rv-preloader{display:none}"}</style>
      </noscript>
      <div ref={frameRef} className="rv-preloader__frame">
        <img src={HERO_POSTER} alt="" className="home__bg" fetchPriority="high" />
        <div className="home__overlay" />
      </div>
      <div ref={glassRef} className="rv-preloader__glass" />
      <div ref={logoRef} className="rv-preloader__logo">
        <RivieraLogoSvg className="rv-preloader__logo-svg" />
      </div>
    </div>
  );
}
