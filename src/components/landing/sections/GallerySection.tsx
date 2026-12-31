"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight, X } from "lucide-react";
import { GALLERY_COLUMNS } from "@/data/landing/rivieraGallery";
import { startLenis, stopLenis } from "@/lib/scroll/lenis";
import { useSiteContent } from "../SiteContentProvider";
import "@/styles/landing/gallery.css";

const COLS = GALLERY_COLUMNS.length;
const ROWS = GALLERY_COLUMNS[0].length;
const CENTER_COL = 2;

/* Por coluna: altura inicial (fração da tela), sentido (-1 sobe, 1 desce) e velocidade */
const ANCHOR = [0.22, 0.55, 0.4, 0.62, 0.22, 0.46];
const DIR = [-1, 1, -1, 1, -1, 1];
const SPEED = [1, 0.82, 1.08, 0.9, 0.86, 1.04];

const SCROLL_LIFT = 0.09; // parte do mosaico formada só com o scroll; o resto acontece ao abrir
const RISE = 0.85; // quanto sobem as colunas pares até formar o mosaico (em telas)
const FALL = 0.4; // quanto descem as ímpares
const SIDE_SHIFT = 0.35; // deslocamento lateral durante a formação (em colunas)
const CURSOR_PAN = 0.34; // alcance lateral do cursor na galeria aberta (em larguras de tela)
const IDLE_DRIFT = 16; // px/s: a galeria aberta nunca fica totalmente parada

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const mod = (n: number, m: number) => ((n % m) + m) % m;
/* Leva n para o equivalente mais próximo de zero dentro do ciclo m */
const nearest = (n: number, m: number) => mod(n + m / 2, m) - m / 2;

/* Largura aproximada das letras na Albra Sans, em "em". As que não estão aqui têm 0.51 */
const LETTER_WIDTHS: [RegExp, number][] = [
  [/[ijlI .,!’]/, 0.23],
  [/[frt]/, 0.35],
  [/[mwMW]/, 0.85],
  [/[A-Z]/, 0.66],
];
const LETTER_SPACING = -0.045;
const wordWidth = (word: string) =>
  [...word].reduce((width, letter) => {
    const known = LETTER_WIDTHS.find(([letters]) => letters.test(letter));
    return width + (known ? known[1] : 0.51) + LETTER_SPACING;
  }, 0);

export function GallerySection() {
  const { gallery } = useSiteContent();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const wordRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tileRefs = useRef<(HTMLDivElement | null)[][]>(GALLERY_COLUMNS.map(() => []));

  const [open, setOpen] = useState(false);
  const [near, setNear] = useState(false);
  const busyRef = useRef(false);
  const openRef = useRef(false);

  /* Estado da animação: fora do React, atualizado a cada frame */
  const motion = useRef({
    openAmt: 0,
    offsets: new Array<number>(COLS).fill(0),
    scroll: 0,
    scrollTarget: 0,
    pan: 0,
    panTarget: 0,
    cursor: 0,
    cursorTarget: 0,
    dragging: false,
    vw: 0,
    vh: 0,
    pad: 0,
    colW: 0,
    colStep: 0,
    rowStep: 0,
  });

  const measure = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const m = motion.current;
    m.vw = stage.clientWidth;
    m.vh = stage.clientHeight;
    m.pad = sectionRef.current
      ? parseFloat(getComputedStyle(sectionRef.current).paddingTop) || 0
      : 0;
    const gap = m.vw < 768 ? 8 : 12;
    const share = m.vw < 600 ? 0.56 : m.vw < 1000 ? 0.36 : 0.262;
    // O mínimo pela altura garante que 5 fotos sempre cubram a tela em loop
    m.colW = Math.round(Math.max(m.vw * share, m.vh * 0.2));
    m.colStep = m.colW + gap;
    m.rowStep = Math.round((m.colW * 4) / 3) + gap;
    stage.style.setProperty("--rv-gallery-col", `${m.colW}px`);
  }, []);

  const render = useCallback(() => {
    const section = sectionRef.current;
    const m = motion.current;
    if (!section || !m.vw) return;

    const rect = section.getBoundingClientRect();
    const stageTop = rect.top + m.pad;
    const travel = Math.max(1, rect.height - m.pad - m.vh);
    const scrolled = clamp01(-stageTop / (travel * 0.88));
    const scrollLift = scrolled * SCROLL_LIFT;
    const lift = scrollLift + (1 - scrollLift) * m.openAmt;

    const cycleX = COLS * m.colStep;
    const shiftX = m.pan + m.cursor - lift * SIDE_SHIFT * m.colStep;

    for (let c = 0; c < COLS; c++) {
      const col = colRefs.current[c];
      if (!col) continue;
      const x = nearest((c - CENTER_COL) * m.colStep + shiftX, cycleX) + (m.vw - m.colW) / 2;
      col.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;

      const anchor = ANCHOR[c] * m.vh;
      const base =
        anchor + (DIR[c] < 0 ? -RISE : FALL) * lift * m.vh + m.offsets[c];
      // As fotos acima da primeira ficam guardadas fora da tela e descem ao formar o mosaico
      const hidden = (1 - lift) * (anchor + m.vh * 0.35);
      const first = Math.floor(-base / m.rowStep);
      for (let n = 0; n < ROWS; n++) {
        const k = first + n;
        const tile = tileRefs.current[c][mod(k, ROWS)];
        if (!tile) continue;
        const y = base + k * m.rowStep - (k < 0 ? hidden : 0);
        tile.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`;
      }
    }

    if (wordRef.current) {
      // Chegada: título e, logo depois, legenda saem do blur conforme a seção sobe
      const arrive = (from: number, to: number) => {
        const t = clamp01((from - stageTop / m.vh) / (from - to));
        return (1 - (1 - t) ** 2).toFixed(3);
      };
      wordRef.current.style.setProperty("--rv-gallery-in", arrive(0.86, 0.2));
      wordRef.current.style.setProperty("--rv-gallery-in-late", arrive(0.58, 0.08));
      wordRef.current.style.transform = `translate3d(0,${(-m.openAmt * 0.08 * m.vh).toFixed(2)}px,0)`;
      wordRef.current.style.opacity = String(1 - clamp01((lift - 0.55) / 0.3));
    }

    // Degradê claro: sobe da base enquanto a seção se encaixa na tela e se dissolve ao abrir a galeria
    if (veilRef.current) {
      const t = clamp01(1 - stageTop / (m.vh * 0.45));
      const rise = t * t * (3 - 2 * t);
      veilRef.current.style.transform = `translate3d(0,${((1 - rise) * 100).toFixed(2)}%,0)`;
      veilRef.current.style.opacity = (1 - m.openAmt).toFixed(3);
    }

    // Navbar: texto escuro no fundo claro, texto claro quando as fotos cobrem o topo
    const covered = lift > 0.6;
    if (section.classList.contains("nav--light") !== covered) {
      section.classList.toggle("nav--light", covered);
      section.classList.toggle("nav--dark", !covered);
      window.dispatchEvent(new Event("riviera:nav-sync"));
    }
  }, []);

  // Posiciona tudo antes da primeira pintura
  useLayoutEffect(() => {
    measure();
    render();
  }, [measure, render]);

  // Loop de animação, ligado só com a seção na tela
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const m = motion.current;
    let running = false;

    const tick = (_time: number, deltaMs: number) => {
      const dt = Math.min(deltaMs, 50) / 1000;
      if (openRef.current && !busyRef.current && !reduced && !m.dragging) {
        m.scrollTarget += IDLE_DRIFT * dt;
      }
      const ease = 1 - Math.exp(-dt * (m.dragging ? 16 : 5.5));
      const step = (m.scrollTarget - m.scroll) * ease;
      m.scroll += step;
      if (openRef.current) {
        for (let c = 0; c < COLS; c++) m.offsets[c] += step * DIR[c] * SPEED[c];
        m.pan += (m.panTarget - m.pan) * ease;
      }
      const reach = reduced ? 0 : 0.03 + (CURSOR_PAN - 0.03) * m.openAmt;
      const cursorX = m.cursorTarget * reach * m.vw;
      m.cursor += (cursorX - m.cursor) * (1 - Math.exp(-dt * 3.2));
      render();
    };

    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        gsap.ticker.add(tick);
      } else if (!entry.isIntersecting && running) {
        running = false;
        gsap.ticker.remove(tick);
      }
    });
    visibility.observe(section);

    // Só baixa as fotos quando o usuário se aproxima da seção
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        preload.disconnect();
      },
      { rootMargin: "150% 0px" },
    );
    preload.observe(section);

    const onResize = () => {
      measure();
      render();
    };
    const resize = new ResizeObserver(onResize);
    resize.observe(stage);

    const onMouse = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || m.dragging) return;
      m.cursorTarget = 0.5 - e.clientX / window.innerWidth;
    };
    const onLeave = () => {
      m.cursorTarget = 0;
    };
    stage.addEventListener("pointermove", onMouse);
    stage.addEventListener("pointerleave", onLeave);

    return () => {
      gsap.ticker.remove(tick);
      visibility.disconnect();
      preload.disconnect();
      resize.disconnect();
      stage.removeEventListener("pointermove", onMouse);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [measure, render]);

  const handleOpen = useCallback(() => {
    const section = sectionRef.current;
    if (!section || busyRef.current) return;
    busyRef.current = true;
    openRef.current = true;
    setOpen(true);

    const m = motion.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    m.scrollTarget = m.scroll;
    m.panTarget = m.pan;

    // Encaixa a seção na tela caso o clique aconteça com ela ainda entrando ou saindo
    const start = section.getBoundingClientRect().top + window.scrollY;
    const top = start + m.pad;
    const y = Math.min(Math.max(window.scrollY, top), start + section.offsetHeight - m.vh);
    const page = { y: window.scrollY };
    if (Math.abs(y - page.y) > 1) {
      gsap.to(page, {
        y,
        duration: reduced ? 0 : 0.7,
        ease: "power3.out",
        onUpdate: () => window.scrollTo(0, page.y),
      });
    }
    gsap.to(m, {
      openAmt: 1,
      duration: reduced ? 0 : 1.5,
      ease: "power3.inOut",
      onComplete: () => {
        busyRef.current = false;
      },
    });
  }, []);

  const handleClose = useCallback(() => {
    if (busyRef.current || !openRef.current) return;
    busyRef.current = true;
    openRef.current = false;

    const m = motion.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 0 : 1.2;
    m.dragging = false;
    m.scrollTarget = m.scroll;
    m.offsets = m.offsets.map((o) => nearest(o, ROWS * m.rowStep));
    m.pan = nearest(m.pan, COLS * m.colStep);
    m.panTarget = 0;
    gsap.to(m.offsets, {
      ...Object.fromEntries(m.offsets.map((_, i) => [i, 0])),
      duration,
      ease: "power3.inOut",
    });
    gsap.to(m, {
      openAmt: 0,
      pan: 0,
      duration,
      ease: "power3.inOut",
      onComplete: () => {
        busyRef.current = false;
        setOpen(false);
        stageRef.current
          ?.querySelector<HTMLButtonElement>(".rv-gallery__toggle")
          ?.focus({ preventScroll: true });
      },
    });
  }, []);

  // Galeria aberta: trava a página e entrega roda, arraste, toque e teclado para as colunas
  useEffect(() => {
    const stage = stageRef.current;
    if (!open || !stage) return;
    const m = motion.current;

    // Sem overflow: hidden no body: ele quebraria o position: sticky do palco
    document.documentElement.classList.add("rv-gallery-open");
    stopLenis();

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!openRef.current) return;
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? m.vh : 1;
      const sideways = e.shiftKey && !e.deltaX;
      m.scrollTarget += sideways ? 0 : e.deltaY * unit * 0.9;
      m.panTarget -= (sideways ? e.deltaY : e.deltaX) * unit * 0.9;
    };

    let pointerId: number | null = null;
    let grabDir = -1;
    let last = { x: 0, y: 0, t: 0 };
    let speed = { x: 0, y: 0 };

    const onDown = (e: PointerEvent) => {
      if (!openRef.current || pointerId !== null || e.button !== 0) return;
      const target = e.target as HTMLElement;
      if (target.closest("button")) return;
      const col = target.closest<HTMLElement>("[data-col]");
      // A coluna agarrada segue o dedo; as vizinhas vão no sentido oposto
      grabDir = col ? DIR[Number(col.dataset.col)] : -1;
      pointerId = e.pointerId;
      stage.setPointerCapture(e.pointerId);
      m.dragging = true;
      stage.dataset.dragging = "true";
      m.scrollTarget = m.scroll;
      m.panTarget = m.pan;
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      speed = { x: 0, y: 0 };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId || !openRef.current) return;
      const dx = e.clientX - last.x;
      const dy = (e.clientY - last.y) * grabDir;
      const dt = Math.max(1, e.timeStamp - last.t);
      m.panTarget += dx;
      m.scrollTarget += dy;
      speed = { x: speed.x * 0.6 + (dx / dt) * 0.4, y: speed.y * 0.6 + (dy / dt) * 0.4 };
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      pointerId = null;
      m.dragging = false;
      delete stage.dataset.dragging;
      // Inércia só se o gesto terminou em movimento
      if (openRef.current && e.timeStamp - last.t < 80) {
        m.panTarget += speed.x * 260;
        m.scrollTarget += speed.y * 260;
      }
    };

    const onKey = (e: KeyboardEvent) => {
      const onButton = (e.target as HTMLElement).closest?.("button");
      const page = m.vh * 0.7;
      if (e.key === "Escape") handleClose();
      else if (e.key === "ArrowDown") m.scrollTarget += 160;
      else if (e.key === "ArrowUp") m.scrollTarget -= 160;
      else if (e.key === "ArrowLeft") m.panTarget += m.colStep * 0.5;
      else if (e.key === "ArrowRight") m.panTarget -= m.colStep * 0.5;
      else if (e.key === "PageDown" || (e.key === " " && !onButton)) m.scrollTarget += page;
      else if (e.key === "PageUp") m.scrollTarget -= page;
      else if (e.key === "Tab") {
        // O botão de sair é o único controle disponível enquanto a galeria está aberta
        stage.querySelector<HTMLButtonElement>(".rv-gallery__toggle")?.focus();
      } else if (e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);

    return () => {
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
      delete stage.dataset.dragging;
      document.documentElement.classList.remove("rv-gallery-open");
      startLenis();
    };
  }, [open, handleClose]);

  return (
    <section
      ref={sectionRef}
      id="gallery"
      className="rv-gallery section nav--dark"
      aria-label="Riviera gallery"
    >
      <div ref={stageRef} className="rv-gallery__stage" data-open={open || undefined}>
        <div ref={wordRef} className="rv-gallery__intro">
          <h2
            className="rv-gallery__word"
            style={
              { "--rv-gallery-word-em": wordWidth(gallery.word).toFixed(2) } as React.CSSProperties
            }
          >
            {gallery.word}
          </h2>
          <p className="rv-gallery__caption">{gallery.caption}</p>
        </div>

        <div className="rv-gallery__columns">
          {GALLERY_COLUMNS.map((column, c) => (
            <div
              key={c}
              ref={(el) => {
                colRefs.current[c] = el;
              }}
              className="rv-gallery__col"
              data-col={c}
            >
              {column.map((_, r) => (
                <div
                  key={r}
                  ref={(el) => {
                    tileRefs.current[c][r] = el;
                  }}
                  className="rv-gallery__tile"
                >
                  {near && (
                    <img
                      src={gallery.photos[c * ROWS + r].src}
                      alt={gallery.photos[c * ROWS + r].alt}
                      decoding="async"
                      draggable={false}
                    />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div ref={veilRef} className="rv-gallery__veil" aria-hidden="true" />

        <button
          type="button"
          className="rv-services-stage__btn rv-gallery__toggle"
          onClick={open ? handleClose : handleOpen}
        >
          <span>{open ? gallery.close : gallery.open}</span>
          {open ? (
            <X size={14} aria-hidden="true" />
          ) : (
            <ArrowUpRight size={15} aria-hidden="true" />
          )}
        </button>
      </div>
    </section>
  );
}
