"use client";

import React, { useEffect, useRef } from "react";
import { onPageReveal } from "@/lib/animations/preloaderReveal";
import "@/styles/landing/hero-video.css";

const HERO_VIDEO = "/video/hero.mp4";
export const HERO_POSTER = "/video/hero-poster.jpg";

/* Vídeo de fundo do Hero + blur progressivo de baixo para cima (leitura do texto) */
export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // Com "reduzir movimento" ativo, fica só a imagem inicial
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    video.muted = true;
    // Só toca enquanto o Hero está na tela
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
    // O preloader já deixa o vídeo tocando; daqui em diante o observer pausa/retoma
    const stopWaiting = onPageReveal(() => observer.observe(video));
    return () => {
      stopWaiting();
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <video
        ref={videoRef}
        className="home__bg"
        src={HERO_VIDEO}
        poster={HERO_POSTER}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="rv-hero-blur" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </>
  );
}
