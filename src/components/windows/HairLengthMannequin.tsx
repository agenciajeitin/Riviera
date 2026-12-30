"use client";

import React, { useMemo } from "react";
import {
  HAIR_LENGTH_OPTIONS,
  HairLengthId,
  HairTypeId,
} from "@/data/landing/rivieraServices";

export type AfroVisualMode = "down" | "afro-up";

export interface HairLengthMannequinProps {
  activeLength: HairLengthId;
  hairType: HairTypeId | null;
  afroMode: AfroVisualMode;
  onChangeAfroMode: (mode: AfroVisualMode) => void;
}

const LENGTH_Y_MAP: Record<HairLengthId, number> = {
  fringe: 76,
  shoulder: 144,
  "shoulder-blades": 180,
  "mid-back": 216,
  waist: 256,
  "lower-back": 296,
  "tail-bone": 334,
};

const AFRO_RADIUS_MAP: Record<HairLengthId, number> = {
  fringe: 46,
  shoulder: 54,
  "shoulder-blades": 62,
  "mid-back": 71,
  waist: 80,
  "lower-back": 89,
  "tail-bone": 97,
};

/** Gera contorno ondulado contínuo descendo dos ombros até targetY */
function buildWavyBodyPath(targetY: number): string {
  const startY = 82;
  const clampedY = Math.max(120, targetY);
  const steps = Math.max(2, Math.round((clampedY - startY) / 34));
  const dy = (clampedY - startY) / steps;

  // Coroa superior
  let d = "M 96 82 C 92 34, 188 34, 184 82 ";

  // Lado direito descendo em ondas S suaves
  let curY = startY;
  for (let i = 0; i < steps; i++) {
    const nextY = startY + (i + 1) * dy;
    const midY = (curY + nextY) / 2;
    const spread = 46 + (i / steps) * 10;
    const waveOut = i % 2 === 0 ? 7 : -6;
    const xCtrl = 140 + spread + waveOut;
    const xEnd = 140 + spread + (i % 2 === 0 ? -3 : 4);
    d += `Q ${xCtrl.toFixed(1)} ${midY.toFixed(1)}, ${xEnd.toFixed(1)} ${nextY.toFixed(1)} `;
    curY = nextY;
  }

  // Pontas inferiores em ondas orgânicas em U suave
  d += `C 174 ${(clampedY + 14).toFixed(1)}, 156 ${(clampedY + 10).toFixed(1)}, 140 ${(
    clampedY + 13
  ).toFixed(1)} `;
  d += `C 124 ${(clampedY + 10).toFixed(1)}, 106 ${(clampedY + 14).toFixed(1)}, 94 ${clampedY.toFixed(
    1
  )} `;

  // Lado esquerdo subindo em ondas espelhadas
  for (let i = steps - 1; i >= 0; i--) {
    const prevY = startY + i * dy;
    const nextY = startY + (i + 1) * dy;
    const midY = (prevY + nextY) / 2;
    const spread = 46 + (i / steps) * 10;
    const waveOut = i % 2 === 0 ? 7 : -6;
    const xCtrl = 140 - (spread + waveOut);
    const xEnd = i === 0 ? 96 : 140 - (spread + (i % 2 === 0 ? -3 : 4));
    d += `Q ${xCtrl.toFixed(1)} ${midY.toFixed(1)}, ${xEnd.toFixed(1)} ${prevY.toFixed(1)} `;
  }

  return d + "Z";
}

/** Gera contorno crespo/cacheado volumoso descendo até targetY */
function buildCoilyDownPath(targetY: number): string {
  const clampedY = Math.max(126, targetY);
  const topY = 34;
  const points: Array<{ x: number; y: number }> = [];

  // Arco superior da cabeça
  const crownSteps = 10;
  for (let i = 0; i <= crownSteps; i++) {
    const t = i / crownSteps;
    const angle = Math.PI + t * Math.PI;
    const rx = 52;
    const ry = 46;
    points.push({
      x: 140 + Math.cos(angle) * rx,
      y: topY + 46 + Math.sin(angle) * ry,
    });
  }

  // Lado direito volumoso descendo
  const sideSteps = Math.max(6, Math.round((clampedY - 80) / 17));
  for (let i = 1; i <= sideSteps; i++) {
    const t = i / sideSteps;
    const y = 80 + t * (clampedY - 80);
    const halfW = 52 + Math.sin(t * Math.PI * 0.85) * 16;
    points.push({ x: 140 + halfW, y });
  }

  // Base arredondada volumosa
  const bottomSteps = 7;
  for (let i = 1; i < bottomSteps; i++) {
    const t = i / bottomSteps;
    const x = 140 + 54 - t * 108;
    const y = clampedY + Math.sin(t * Math.PI) * 14;
    points.push({ x, y });
  }

  // Lado esquerdo subindo
  for (let i = sideSteps; i >= 1; i--) {
    const t = i / sideSteps;
    const y = 80 + t * (clampedY - 80);
    const halfW = 52 + Math.sin(t * Math.PI * 0.85) * 16;
    points.push({ x: 140 - halfW, y });
  }

  // Transforma os vértices em arcos crespos orgânicos (scallops)
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} `;
  for (let i = 0; i < points.length; i++) {
    const curr = points[i];
    const next = points[(i + 1) % points.length];
    const mx = (curr.x + next.x) / 2;
    const my = (curr.y + next.y) / 2;
    const dx = next.x - curr.x;
    const dy = next.y - curr.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    // Normal apontando para fora
    const nx = dy / len;
    const ny = -dx / len;
    const puff = 6.5 + ((i * 7) % 5);
    const cx = mx + nx * puff;
    const cy = my + ny * puff;
    d += `Q ${cx.toFixed(1)} ${cy.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)} `;
  }

  return d + "Z";
}

/** Gera contorno escultural de Afro volumoso para cima ("Blackzão") */
function buildAfroCrownPath(cx: number, cy: number, radius: number): string {
  const lobes = 34;
  const rx = radius * 1.07;
  const ry = radius * 0.96;
  const pts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < lobes; i++) {
    const angle = (i / lobes) * Math.PI * 2;
    // Leve achatamento orgânico na nuca para abraçar o pescoço/ombros naturalmente
    const bottomIndent =
      Math.sin(angle) > 0.55 ? (Math.sin(angle) - 0.55) * (radius * 0.24) : 0;
    const jitter = ((i * 17) % 7) - 3;
    pts.push({
      x: cx + Math.cos(angle) * (rx + jitter * 0.7),
      y: cy + Math.sin(angle) * (ry + jitter * 0.6) - bottomIndent,
    });
  }

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} `;
  for (let i = 0; i < pts.length; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % pts.length];
    const mx = (curr.x + next.x) / 2;
    const my = (curr.y + next.y) / 2;
    const vx = mx - cx;
    const vy = my - cy;
    const vLen = Math.max(1, Math.hypot(vx, vy));
    const puff = 7.5 + ((i * 11) % 5);
    const ctrlX = mx + (vx / vLen) * puff;
    const ctrlY = my + (vy / vLen) * puff;
    d += `Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)} `;
  }
  return d + "Z";
}

export function HairLengthMannequin({
  activeLength,
  hairType,
  afroMode,
  onChangeAfroMode,
}: HairLengthMannequinProps) {
  const effectiveType: HairTypeId = hairType ?? "regular-thin";
  const isAfro = effectiveType === "coarse-afro";
  const isAfroUp = isAfro && afroMode === "afro-up";
  const isFringe = activeLength === "fringe";

  const activeOption =
    HAIR_LENGTH_OPTIONS.find((l) => l.id === activeLength) ?? HAIR_LENGTH_OPTIONS[3];
  const lineY = LENGTH_Y_MAP[activeLength] ?? 216;
  const afroRadius = AFRO_RADIUS_MAP[activeLength] ?? 71;
  // Centro do afro sobe levemente conforme cresce para manter o blackzão sempre enquadrado sem cortar o topo
  const afroCenterY = Math.max(106, 90 + (afroRadius - 54) * 0.36);

  const textureLabel =
    effectiveType === "regular-thin"
      ? "Straight · Fine/Medium"
      : effectiveType === "regular-thick"
        ? "Wavy · Medium/Thick"
        : isAfroUp
          ? "Afro Crown · Natural Up"
          : "Coily · Stretched Down";

  const straightStrands = useMemo(() => {
    const count = 21;
    const endY = isFringe ? 166 : lineY;
    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1); // 0..1
      const topX = 112 + t * 56;
      const midX = 104 + t * 72;
      const botX = 106 + t * 68;
      const curveY = 64 + Math.abs(t - 0.5) * 14;
      const tipDrop = Math.sin(t * Math.PI) * 10;
      return {
        key: i,
        d: `M ${topX.toFixed(1)} ${curveY.toFixed(1)} C ${midX.toFixed(1)} ${(
          (curveY + endY) *
          0.45
        ).toFixed(1)}, ${botX.toFixed(1)} ${((curveY + endY) * 0.78).toFixed(
          1
        )}, ${botX.toFixed(1)} ${(endY + tipDrop).toFixed(1)}`,
        highlight: i % 4 === 1 || i % 7 === 0,
        opacity: i % 3 === 0 ? 0.52 : 0.28,
      };
    });
  }, [lineY, isFringe]);

  const wavyStrands = useMemo(() => {
    const count = 16;
    const endY = isFringe ? 172 : lineY;
    const segs = Math.max(2, Math.round((endY - 68) / 36));
    const dy = (endY - 68) / segs;

    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      const baseX = 102 + t * 76;
      let d = `M ${(112 + t * 56).toFixed(1)} ${(58 + Math.abs(t - 0.5) * 12).toFixed(1)} `;
      for (let s = 0; s < segs; s++) {
        const y0 = 68 + s * dy;
        const y1 = 68 + (s + 1) * dy;
        const ym = (y0 + y1) / 2;
        const amp = (s % 2 === 0 ? 1 : -1) * (8 + Math.sin(t * Math.PI) * 4);
        d += `Q ${(baseX + amp).toFixed(1)} ${ym.toFixed(1)}, ${baseX.toFixed(1)} ${y1.toFixed(
          1
        )} `;
      }
      return {
        key: i,
        d,
        highlight: i % 3 === 1,
      };
    });
  }, [lineY, isFringe]);

  const coilyDownTexture = useMemo(() => {
    const coils: Array<{ key: string; cx: number; cy: number; r: number; light: boolean }> = [];
    const maxY = Math.max(130, lineY);
    let idx = 0;
    for (let y = 58; y <= maxY - 6; y += 16) {
      const progress = (y - 58) / Math.max(1, maxY - 58);
      const halfSpan = 36 + Math.sin(progress * Math.PI * 0.85) * 18;
      for (let x = 140 - halfSpan; x <= 140 + halfSpan; x += 15) {
        const jitterX = ((idx * 13) % 7) - 3;
        const jitterY = ((idx * 19) % 7) - 3;
        coils.push({
          key: `cd-${idx}`,
          cx: x + jitterX,
          cy: y + jitterY,
          r: 5.5 + (idx % 3) * 1.4,
          light: idx % 5 === 0 || idx % 7 === 0,
        });
        idx++;
      }
    }
    return coils;
  }, [lineY]);

  const afroUpTexture = useMemo(() => {
    const coils: Array<{ key: string; cx: number; cy: number; r: number; light: boolean }> = [];
    const rings = [0.22, 0.44, 0.66, 0.85];
    let idx = 0;
    for (const frac of rings) {
      const ringR = afroRadius * frac;
      const count = Math.max(6, Math.round(frac * 24));
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + frac * 1.7;
        const cx = 140 + Math.cos(angle) * ringR * 1.04;
        const cy = afroCenterY + Math.sin(angle) * ringR * 0.92;
        coils.push({
          key: `au-${idx}`,
          cx,
          cy,
          r: 5.5 + (idx % 3) * 1.6,
          light: Math.sin(angle) < -0.15 && idx % 2 === 0,
        });
        idx++;
      }
    }
    return coils;
  }, [afroRadius, afroCenterY]);

  const straightBodyPath = useMemo(() => {
    const endY = isFringe ? 166 : Math.max(122, lineY);
    return `M 103 78 C 102 36, 178 36, 177 78 C 181 112, 180 ${Math.max(
      118,
      endY - 26
    )}, 175 ${endY} C 158 ${endY + 12}, 122 ${endY + 12}, 105 ${endY} C 100 ${Math.max(
      118,
      endY - 26
    )}, 99 112, 103 78 Z`;
  }, [lineY, isFringe]);

  const wavyBodyPath = useMemo(
    () => buildWavyBodyPath(isFringe ? 172 : lineY),
    [lineY, isFringe]
  );

  const coilyDownPath = useMemo(() => buildCoilyDownPath(lineY), [lineY]);

  const afroCrownPath = useMemo(
    () => buildAfroCrownPath(140, afroCenterY, afroRadius),
    [afroCenterY, afroRadius]
  );

  return (
    <div className="rv-silhouette-box">
      {/* Cabeçalho compacto com a textura ativa + toggle exclusivo para cabelo crespo (Para Baixo | Blackzão) */}
      <div className="rv-silhouette-top">
        <span className="rv-silhouette-texture-pill">{textureLabel}</span>

        {isAfro && (
          <div className="rv-afro-toggle" role="group" aria-label="Afro hair direction">
            <button
              type="button"
              className={`rv-afro-toggle__btn${afroMode === "down" ? " is-active" : ""}`}
              onClick={() => onChangeAfroMode("down")}
            >
              Down
            </button>
            <button
              type="button"
              className={`rv-afro-toggle__btn${afroMode === "afro-up" ? " is-active" : ""}`}
              onClick={() => onChangeAfroMode("afro-up")}
            >
              Afro Up
            </button>
          </div>
        )}
      </div>

      <svg
        viewBox="0 0 280 370"
        className="rv-silhouette-svg"
        fill="none"
        aria-label={`Hair length visual guide: ${activeOption.label} (${textureLabel})`}
      >
        <defs>
          {/* Gradientes realistas de cabelo castanho-espresso com brilho quente */}
          <linearGradient id="rvStraightGrad" x1="140" y1="36" x2="140" y2="345" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#261910" />
            <stop offset="22%" stopColor="#4c3422" />
            <stop offset="48%" stopColor="#322115" />
            <stop offset="76%" stopColor="#442e1d" />
            <stop offset="100%" stopColor="#22160d" />
          </linearGradient>

          <linearGradient id="rvWavyGrad" x1="100" y1="40" x2="185" y2="345" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#24170e" />
            <stop offset="30%" stopColor="#583c26" />
            <stop offset="56%" stopColor="#2d1e13" />
            <stop offset="82%" stopColor="#4f3521" />
            <stop offset="100%" stopColor="#1e130b" />
          </linearGradient>

          <radialGradient id="rvCoilyGrad" cx="46%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#4a3423" />
            <stop offset="48%" stopColor="#261a11" />
            <stop offset="100%" stopColor="#140d08" />
          </radialGradient>

          <radialGradient id="rvAfroHaloGrad" cx="48%" cy="34%" r="64%">
            <stop offset="0%" stopColor="#473322" />
            <stop offset="52%" stopColor="#231810" />
            <stop offset="88%" stopColor="#140d08" />
            <stop offset="100%" stopColor="#0f0a06" />
          </radialGradient>

          {/* Brilho especular horizontal (reflexo sedoso de estúdio) */}
          <linearGradient id="rvSilkSheen" x1="95" y1="0" x2="185" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(226,205,168,0)" />
            <stop offset="32%" stopColor="rgba(244,226,194,0.28)" />
            <stop offset="52%" stopColor="rgba(255,247,232,0.42)" />
            <stop offset="72%" stopColor="rgba(226,205,168,0.22)" />
            <stop offset="100%" stopColor="rgba(226,205,168,0)" />
          </linearGradient>

          {/* Clip paths dinâmicos para manter os fios sempre dentro da silhueta do cabelo */}
          <clipPath id="rvClipStraight">
            <path d={straightBodyPath} />
          </clipPath>
          <clipPath id="rvClipWavy">
            <path d={wavyBodyPath} />
          </clipPath>
          <clipPath id="rvClipCoilyDown">
            <path d={coilyDownPath} />
          </clipPath>
          <clipPath id="rvClipAfroUp">
            <path d={afroCrownPath} />
          </clipPath>
        </defs>

        {/* Auréola sutil de estúdio */}
        <circle
          cx="140"
          cy={isAfroUp ? afroCenterY : 122}
          r={isAfroUp ? Math.min(130, afroRadius + 24) : 108}
          stroke="rgba(226,205,168,0.1)"
          strokeWidth="1"
          style={{ transition: "all 0.4s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />

        {/* Manequim anatômico refinado de costas (cabeça, pescoço, ombros, costas e cintura) */}
        <g className="rv-mannequin-body" opacity="0.9">
          {/* Cabeça */}
          <ellipse
            cx="140"
            cy="74"
            rx="25"
            ry="31"
            fill="rgba(255,247,240,0.035)"
            stroke="rgba(255,247,240,0.34)"
            strokeWidth="1.35"
          />
          {/* Pescoço e ombros */}
          <path
            d="M 127 102 C 127 115, 121 124, 102 129 C 80 135, 67 148, 62 172 L 55 236 M 153 102 C 153 115, 159 124, 178 129 C 200 135, 213 148, 218 172 L 225 236"
            stroke="rgba(255,247,240,0.34)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Silhueta das costas e cintura */}
          <path
            d="M 86 164 C 91 206, 97 236, 96 258 C 94 282, 85 314, 82 354 M 194 164 C 189 206, 183 236, 184 258 C 186 282, 195 314, 198 354"
            stroke="rgba(255,247,240,0.24)"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          {/* Linha central sutil da coluna/ombros */}
          <path
            d="M 140 126 L 140 288"
            stroke="rgba(255,247,240,0.07)"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
        </g>

        {/* ─── 1. CABELO LISO REALISTA (Fine to Medium — Thin) ─── */}
        {effectiveType === "regular-thin" && (
          <g className="rv-hair-layer" opacity={isFringe ? 0.32 : 1}>
            <path
              d={straightBodyPath}
              fill="url(#rvStraightGrad)"
              stroke="rgba(226,205,168,0.32)"
              strokeWidth="1"
            />
            <g clipPath="url(#rvClipStraight)">
              {straightStrands.map((s) => (
                <path
                  key={s.key}
                  d={s.d}
                  stroke={s.highlight ? "rgba(226,205,168,0.52)" : "rgba(18,11,6,0.58)"}
                  strokeWidth={s.highlight ? 1.15 : 0.9}
                  opacity={s.opacity}
                  strokeLinecap="round"
                />
              ))}
              {/* Faixa de brilho sedoso típico de cabelo liso */}
              <path
                d="M 98 94 Q 140 105 182 94 L 182 110 Q 140 121 98 110 Z"
                fill="url(#rvSilkSheen)"
              />
              {lineY > 195 && (
                <path
                  d={`M 98 ${(lineY * 0.68).toFixed(0)} Q 140 ${(lineY * 0.68 + 10).toFixed(
                    0
                  )} 182 ${(lineY * 0.68).toFixed(0)} L 182 ${(lineY * 0.68 + 14).toFixed(
                    0
                  )} Q 140 ${(lineY * 0.68 + 24).toFixed(0)} 98 ${(lineY * 0.68 + 14).toFixed(
                    0
                  )} Z`}
                  fill="url(#rvSilkSheen)"
                  opacity="0.65"
                />
              )}
              {/* Risca central suave */}
              <path
                d="M 140 42 L 140 84"
                stroke="rgba(255,247,240,0.22)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </g>
          </g>
        )}

        {/* ─── 2. CABELO ONDULADO REALISTA (Medium to Thick) ─── */}
        {effectiveType === "regular-thick" && (
          <g className="rv-hair-layer" opacity={isFringe ? 0.32 : 1}>
            <path
              d={wavyBodyPath}
              fill="url(#rvWavyGrad)"
              stroke="rgba(226,205,168,0.34)"
              strokeWidth="1.1"
            />
            <g clipPath="url(#rvClipWavy)">
              {wavyStrands.map((s) => (
                <path
                  key={s.key}
                  d={s.d}
                  stroke={s.highlight ? "rgba(232,208,168,0.46)" : "rgba(18,11,6,0.55)"}
                  strokeWidth={s.highlight ? 1.8 : 1.3}
                  strokeLinecap="round"
                />
              ))}
              {/* Ondas de luz refletindo nas cristas */}
              <path
                d="M 92 106 Q 118 96 140 108 T 188 106"
                stroke="rgba(255,244,224,0.34)"
                strokeWidth="6"
                strokeLinecap="round"
              />
              {lineY > 190 && (
                <path
                  d="M 90 166 Q 118 156 140 168 T 190 166"
                  stroke="rgba(244,224,188,0.24)"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              )}
              {lineY > 250 && (
                <path
                  d="M 88 228 Q 118 218 140 230 T 192 228"
                  stroke="rgba(244,224,188,0.2)"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
              )}
            </g>
          </g>
        )}

        {/* ─── 3A. CABELO CRESPO PARA BAIXO / ESTICADO (Coarse / Afro — Down) ─── */}
        {isAfro && !isAfroUp && (
          <g className="rv-hair-layer">
            <path
              d={coilyDownPath}
              fill="url(#rvCoilyGrad)"
              stroke="rgba(226,205,168,0.3)"
              strokeWidth="1.15"
            />
            <g clipPath="url(#rvClipCoilyDown)">
              {coilyDownTexture.map((c) => (
                <path
                  key={c.key}
                  d={`M ${(c.cx - c.r).toFixed(1)} ${c.cy.toFixed(1)} a ${c.r.toFixed(
                    1
                  )} ${(c.r * 0.85).toFixed(1)} 0 1 1 ${(c.r * 1.65).toFixed(1)} ${(
                    c.r * 0.55
                  ).toFixed(1)}`}
                  stroke={c.light ? "rgba(226,205,168,0.36)" : "rgba(10,6,3,0.65)"}
                  strokeWidth={c.light ? 1.3 : 1.5}
                  strokeLinecap="round"
                />
              ))}
            </g>
          </g>
        )}

        {/* ─── 3B. BLACKZÃO / AFRO VOLUMOSO PARA CIMA (Coarse / Afro — Afro Up) ─── */}
        {isAfroUp && (
          <g className="rv-hair-layer">
            <path
              d={afroCrownPath}
              fill="url(#rvAfroHaloGrad)"
              stroke="rgba(226,205,168,0.38)"
              strokeWidth="1.25"
              style={{ transition: "all 0.42s cubic-bezier(0.22, 1, 0.36, 1)" }}
            />
            <g clipPath="url(#rvClipAfroUp)">
              {afroUpTexture.map((c) => (
                <path
                  key={c.key}
                  d={`M ${(c.cx - c.r).toFixed(1)} ${c.cy.toFixed(1)} a ${c.r.toFixed(
                    1
                  )} ${(c.r * 0.88).toFixed(1)} 0 1 1 ${(c.r * 1.6).toFixed(1)} ${(
                    c.r * 0.52
                  ).toFixed(1)}`}
                  stroke={c.light ? "rgba(232,210,174,0.42)" : "rgba(8,5,2,0.68)"}
                  strokeWidth={c.light ? 1.35 : 1.6}
                  strokeLinecap="round"
                />
              ))}
              {/* Luz de recorte suave iluminando o topo do blackzão */}
              <ellipse
                cx="140"
                cy={afroCenterY - afroRadius * 0.52}
                rx={afroRadius * 0.62}
                ry={afroRadius * 0.22}
                fill="rgba(244,226,194,0.12)"
              />
            </g>
          </g>
        )}

        {/* Destaque especial de Franja quando "Fringe Only" estiver ativo */}
        {isFringe && (
          <g>
            <path
              d="M 114 70 C 118 40, 162 40, 166 70 C 156 80, 124 80, 114 70 Z"
              fill="url(#rvStraightGrad)"
              stroke="#e2cda8"
              strokeWidth="1.5"
            />
            <path
              d="M 122 50 C 122 60, 122 68, 120 74 M 134 46 C 134 58, 134 68, 134 75 M 146 46 C 146 58, 146 68, 146 75 M 158 50 C 158 60, 158 68, 160 74"
              stroke="rgba(244,226,194,0.45)"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Marcações de referência dos comprimentos + régua ativa em champanhe */}
        {HAIR_LENGTH_OPTIONS.filter((o) => o.id !== "fringe").map((opt) => {
          const y = LENGTH_Y_MAP[opt.id];
          const isCurrent = opt.id === activeLength;
          return (
            <g key={opt.id}>
              <line
                x1={isCurrent ? 26 : 212}
                x2={isCurrent ? 254 : 232}
                y1={y}
                y2={y}
                stroke={isCurrent ? "#e2cda8" : "rgba(255,247,240,0.2)"}
                strokeWidth={isCurrent ? 1.8 : 1}
                strokeDasharray={isCurrent ? (isAfroUp ? "5 4" : "none") : "3 3"}
              />
              {isCurrent && <circle cx="26" cy={y} r="4" fill="#e2cda8" />}
              {isCurrent && <circle cx="254" cy={y} r="4" fill="#e2cda8" />}
            </g>
          );
        })}

        {isFringe && (
          <g>
            <line x1="26" x2="254" y1={lineY} y2={lineY} stroke="#e2cda8" strokeWidth="1.8" />
            <circle cx="26" cy={lineY} r="4" fill="#e2cda8" />
            <circle cx="254" cy={lineY} r="4" fill="#e2cda8" />
          </g>
        )}
      </svg>

      <div className="rv-silhouette-footer">
        <span className="rv-silhouette-caption">{activeOption.label}</span>
        {isAfroUp && (
          <span className="rv-silhouette-note">
            Stretched length reference for pricing
          </span>
        )}
      </div>
    </div>
  );
}
