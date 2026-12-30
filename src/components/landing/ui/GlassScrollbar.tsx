"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { scrollToImmediate } from "@/lib/scroll/lenis";

const TRACK_PADDING = 14;
const MIN_THUMB_HEIGHT = 44;

export function GlassScrollbar() {
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const thumbHeightRef = useRef(64);
  const thumbTopRef = useRef(TRACK_PADDING);
  const sectionsRef = useRef<HTMLElement[]>([]);
  const rafRef = useRef<number | null>(null);

  const visibleRef = useRef(false);
  const scrollingRef = useRef(false);
  const onLightBgRef = useRef(false);

  const [visible, setVisible] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [onLightBg, setOnLightBg] = useState(false);

  const hideTimerRef = useRef<number | null>(null);

  const applyThumbDom = useCallback(() => {
    const el = thumbRef.current;
    if (!el) return;
    el.style.height = `${thumbHeightRef.current}px`;
    el.style.transform = `translate3d(0, ${thumbTopRef.current}px, 0)`;
  }, []);

  const refreshSections = useCallback(() => {
    sectionsRef.current = Array.from(document.querySelectorAll<HTMLElement>(".section"));
  }, []);

  const updateThumb = useCallback(() => {
    const doc = document.documentElement;
    const scrollHeight = doc.scrollHeight;
    const clientHeight = window.innerHeight;
    const maxScroll = scrollHeight - clientHeight;

    if (maxScroll <= 4) {
      if (visibleRef.current) {
        visibleRef.current = false;
        setVisible(false);
      }
      return;
    }

    if (!visibleRef.current) {
      visibleRef.current = true;
      setVisible(true);
    }

    const trackHeight = Math.max(0, clientHeight - TRACK_PADDING * 2);
    const ratio = clientHeight / scrollHeight;
    const thumbHeight = Math.max(
      MIN_THUMB_HEIGHT,
      Math.min(trackHeight * 0.45, trackHeight * ratio)
    );
    const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const maxTop = trackHeight - thumbHeight;
    const top = TRACK_PADDING + progress * maxTop;

    thumbHeightRef.current = thumbHeight;
    thumbTopRef.current = top;
    applyThumbDom();

    // Detecta se o centro da pill está sobre uma seção de fundo claro (.nav--dark)
    // Percorre em ordem reversa para priorizar seções que sobem por cima do hero sticky
    const pillCenterY = top + thumbHeight / 2;
    const sections = sectionsRef.current;
    let isLightSurface = false;
    for (let i = sections.length - 1; i >= 0; i--) {
      const rect = sections[i].getBoundingClientRect();
      if (rect.top <= pillCenterY && rect.bottom >= pillCenterY) {
        isLightSurface = sections[i].classList.contains("nav--dark");
        break;
      }
    }

    if (onLightBgRef.current !== isLightSurface) {
      onLightBgRef.current = isLightSurface;
      setOnLightBg(isLightSurface);
    }
  }, [applyThumbDom]);

  const scheduleUpdate = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      updateThumb();
    });
  }, [updateThumb]);

  useEffect(() => {
    if (visible) {
      applyThumbDom();
    }
  }, [visible, applyThumbDom]);

  useEffect(() => {
    refreshSections();
    updateThumb();

    const onScroll = () => {
      scheduleUpdate();
      if (!scrollingRef.current) {
        scrollingRef.current = true;
        setScrolling(true);
      }
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = window.setTimeout(() => {
        scrollingRef.current = false;
        setScrolling(false);
      }, 900);
    };

    const onLayoutChange = () => {
      refreshSections();
      scheduleUpdate();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onLayoutChange, { passive: true });
    window.addEventListener("riviera:nav-sync", onLayoutChange);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && document.body) {
      ro = new ResizeObserver(onLayoutChange);
      ro.observe(document.body);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onLayoutChange);
      window.removeEventListener("riviera:nav-sync", onLayoutChange);
      ro?.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [refreshSections, scheduleUpdate, updateThumb]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    draggingRef.current = true;
    setDragging(true);
    dragStartYRef.current = e.clientY;
    dragStartScrollRef.current = window.scrollY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const doc = document.documentElement;
    const clientHeight = window.innerHeight;
    const maxScroll = doc.scrollHeight - clientHeight;
    if (maxScroll <= 0) return;

    const trackHeight = Math.max(1, clientHeight - TRACK_PADDING * 2 - thumbHeightRef.current);
    const deltaY = e.clientY - dragStartYRef.current;
    const targetScroll = dragStartScrollRef.current + (deltaY / trackHeight) * maxScroll;

    scrollToImmediate(Math.min(maxScroll, Math.max(0, targetScroll)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  if (!visible) return null;

  return (
    <div
      className={`home__scrollbar${scrolling || dragging ? " is-active" : ""}${
        dragging ? " is-dragging" : ""
      }${onLightBg ? " is-on-light" : ""}`}
      aria-hidden="true"
    >
      <div
        ref={thumbRef}
        className="home__scrollbar-pill"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />
    </div>
  );
}
