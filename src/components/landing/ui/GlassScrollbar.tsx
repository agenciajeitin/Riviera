"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

const TRACK_PADDING = 14;
const MIN_THUMB_HEIGHT = 44;

export function GlassScrollbar() {
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartScrollRef = useRef(0);

  const [visible, setVisible] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [onLightBg, setOnLightBg] = useState(false);
  const [thumbStyle, setThumbStyle] = useState({ height: 64, top: TRACK_PADDING });

  const hideTimerRef = useRef<number | null>(null);

  const updateThumb = useCallback(() => {
    const doc = document.documentElement;
    const scrollHeight = doc.scrollHeight;
    const clientHeight = window.innerHeight;
    const maxScroll = scrollHeight - clientHeight;

    if (maxScroll <= 4) {
      setVisible(false);
      return;
    }

    setVisible(true);
    const trackHeight = Math.max(0, clientHeight - TRACK_PADDING * 2);
    const ratio = clientHeight / scrollHeight;
    const thumbHeight = Math.max(
      MIN_THUMB_HEIGHT,
      Math.min(trackHeight * 0.45, trackHeight * ratio)
    );
    const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const maxTop = trackHeight - thumbHeight;
    const top = TRACK_PADDING + progress * maxTop;

    // Detecta se o centro da pill está sobre uma seção de fundo claro (.nav--dark)
    // Percorre em ordem reversa para priorizar seções que sobem por cima do hero sticky
    const pillCenterY = top + thumbHeight / 2;
    const sections = Array.from(document.querySelectorAll<HTMLElement>(".section"));
    let isLightSurface = false;
    for (let i = sections.length - 1; i >= 0; i--) {
      const rect = sections[i].getBoundingClientRect();
      if (rect.top <= pillCenterY && rect.bottom >= pillCenterY) {
        isLightSurface = sections[i].classList.contains("nav--dark");
        break;
      }
    }

    setOnLightBg(isLightSurface);
    setThumbStyle({ height: thumbHeight, top });
  }, []);

  useEffect(() => {
    updateThumb();

    const onScroll = () => {
      updateThumb();
      setScrolling(true);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = window.setTimeout(() => {
        setScrolling(false);
      }, 900);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateThumb, { passive: true });
    window.addEventListener("riviera:nav-sync", updateThumb);

    const ro = new ResizeObserver(() => updateThumb());
    ro.observe(document.documentElement);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateThumb);
      window.removeEventListener("riviera:nav-sync", updateThumb);
      ro.disconnect();
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [updateThumb]);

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

    const trackHeight = Math.max(1, clientHeight - TRACK_PADDING * 2 - thumbStyle.height);
    const deltaY = e.clientY - dragStartYRef.current;
    const targetScroll = dragStartScrollRef.current + (deltaY / trackHeight) * maxScroll;

    window.scrollTo({
      top: Math.min(maxScroll, Math.max(0, targetScroll)),
      behavior: "instant" as ScrollBehavior,
    });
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
        style={{
          height: `${thumbStyle.height}px`,
          transform: `translate3d(0, ${thumbStyle.top}px, 0)`,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />
    </div>
  );
}
