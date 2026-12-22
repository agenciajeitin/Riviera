"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Moon, Sun, Type } from "lucide-react";

type FontCategory = "albra" | "serif" | "sans";

interface FontWeightOption {
  label: string;
  weight: number;
  style?: "normal" | "italic";
}

interface FontSpec {
  id: string;
  name: string;
  familyCss: string;
  category: FontCategory;
  badge: string;
  note: string;
  weights: FontWeightOption[];
}

const INSTALLED_FONTS: FontSpec[] = [
  {
    id: "albra-display",
    name: "Albra Display",
    familyCss: '"Albra Display", Georgia, serif',
    category: "albra",
    badge: "Fonte da Cliente",
    note: "Alto contraste editorial — ideal para títulos grandes do Hero e Sessão 2",
    weights: [
      { label: "Light 300", weight: 300 },
      { label: "Regular 400", weight: 400 },
      { label: "Bold 700", weight: 700 },
    ],
  },
  {
    id: "albra",
    name: "Albra",
    familyCss: '"Albra", Georgia, serif',
    category: "albra",
    badge: "Fonte da Cliente",
    note: "Serif principal equilibrada — versátil para títulos e subtítulos",
    weights: [
      { label: "Regular 400", weight: 400 },
      { label: "Bold 700", weight: 700 },
    ],
  },
  {
    id: "albra-book",
    name: "Albra Book",
    familyCss: '"Albra Book", Georgia, serif',
    category: "albra",
    badge: "Fonte da Cliente",
    note: "Serif editorial suave — ótima para chamadas e textos médios",
    weights: [
      { label: "Light 300", weight: 300 },
      { label: "Regular 400", weight: 400 },
      { label: "Bold 700", weight: 700 },
    ],
  },
  {
    id: "albra-text",
    name: "Albra Text",
    familyCss: '"Albra Text", Georgia, serif',
    category: "albra",
    badge: "Fonte da Cliente",
    note: "Serif otimizada para leitura longa e parágrafos",
    weights: [
      { label: "Light 300", weight: 300 },
      { label: "Regular 400", weight: 400 },
      { label: "Bold 700", weight: 700 },
    ],
  },
  {
    id: "albra-sans",
    name: "Albra Sans",
    familyCss: '"Albra Sans", Arial, sans-serif',
    category: "albra",
    badge: "Fonte da Cliente",
    note: "Sans humanista da mesma família — ótima para menus, botões e subtítulos",
    weights: [
      { label: "Light 300", weight: 300 },
      { label: "Regular 400", weight: 400 },
      { label: "Bold 700", weight: 700 },
    ],
  },
  {
    id: "albra-grotesk",
    name: "Albra Grotesk",
    familyCss: '"Albra Grotesk", Arial, sans-serif',
    category: "albra",
    badge: "Fonte da Cliente",
    note: "Sans geométrica limpa — excelente para UI, cards e corpo de texto",
    weights: [
      { label: "Light 300", weight: 300 },
      { label: "Regular 400", weight: 400 },
      { label: "Bold 700", weight: 700 },
    ],
  },
  {
    id: "dm-serif-display",
    name: "DM Serif Display",
    familyCss: 'var(--font-dm-serif-display), "DM Serif Display", Georgia, serif',
    category: "serif",
    badge: "Em uso no Hero",
    note: "Google Font serif de display — atual no Hero e na Sessão 2",
    weights: [
      { label: "Regular 400", weight: 400, style: "normal" },
      { label: "Italic 400", weight: 400, style: "italic" },
    ],
  },
  {
    id: "audrey",
    name: "Audrey",
    familyCss: '"Audrey", Georgia, serif',
    category: "serif",
    badge: "Site Referência",
    note: "Serif elegante de traço fino do site referência",
    weights: [
      { label: "Regular 400", weight: 400 },
      { label: "Medium 500", weight: 500 },
      { label: "Bold 700", weight: 700 },
      { label: "Italic 500", weight: 500, style: "italic" },
    ],
  },
  {
    id: "quichesans",
    name: "QuicheSans",
    familyCss: '"Quichesans", Arial, sans-serif',
    category: "serif",
    badge: "Site Referência",
    note: "Display de alto contraste usada nos títulos do site referência",
    weights: [
      { label: "Thin 100", weight: 100 },
      { label: "Light 300", weight: 300 },
      { label: "Regular 400", weight: 400 },
      { label: "Medium 500", weight: 500 },
      { label: "Bold 700", weight: 700 },
      { label: "Black 900", weight: 900 },
    ],
  },
  {
    id: "century-gothic",
    name: "Century Gothic / Gothic",
    familyCss: '"Century Gothic", "Gothic", Arial, sans-serif',
    category: "sans",
    badge: "Em uso no Corpo",
    note: "Sans geométrica atual nos menus, botões e subtítulos",
    weights: [{ label: "Regular 400", weight: 400 }],
  },
];

const DEFAULT_HEADLINE =
  "Wake up with straight hair, ready for everyday life in Sydney.";
const DEFAULT_SECTION2 =
  "More than seven years of experience specialising in hair transformations.";
const DEFAULT_BODY =
  "Personalised Nanoplastia and smoothing treatments built for Sydney's coastal humidity and full calendars. Wash, dry naturally and walk out the door.";

export function FontsShowcaseClient() {
  const [darkPreview, setDarkPreview] = useState(false);
  const [uppercase, setUppercase] = useState(false);
  const [filter, setFilter] = useState<"all" | FontCategory>("all");
  const [fontSize, setFontSize] = useState(52);
  const [letterSpacing, setLetterSpacing] = useState(-0.02);
  const [sampleText, setSampleText] = useState(DEFAULT_HEADLINE);
  const [selectedWeights, setSelectedWeights] = useState<Record<string, number>>({});

  const visibleFonts =
    filter === "all"
      ? INSTALLED_FONTS
      : INSTALLED_FONTS.filter((f) => f.category === filter);

  const bgPage = darkPreview ? "#1b130d" : "#fff7f0";
  const fgPage = darkPreview ? "#fff7f0" : "#382718";
  const cardBg = darkPreview ? "rgba(255, 247, 240, 0.05)" : "#ffffff";
  const cardBorder = darkPreview
    ? "rgba(255, 247, 240, 0.14)"
    : "rgba(56, 39, 24, 0.12)";
  const mutedFg = darkPreview
    ? "rgba(255, 247, 240, 0.62)"
    : "rgba(56, 39, 24, 0.58)";

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: bgPage,
        color: fgPage,
        transition: "background-color 0.3s ease, color 0.3s ease",
        fontFamily: '"Century Gothic", "Gothic", Arial, sans-serif',
      }}
    >
      {/* Barra superior fixa com controles */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          backgroundColor: darkPreview
            ? "rgba(27, 19, 13, 0.86)"
            : "rgba(255, 247, 240, 0.9)",
          backdropFilter: "blur(14px)",
          borderBottom: `1px solid ${cardBorder}`,
          padding: "16px clamp(20px, 4vw, 56px)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                borderRadius: 999,
                border: `1px solid ${cardBorder}`,
                color: fgPage,
                textDecoration: "none",
                fontSize: 13,
              }}
            >
              <ArrowLeft size={14} />
              <span>Voltar ao site</span>
            </Link>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Type size={16} />
                <strong style={{ fontSize: 15, letterSpacing: "0.02em" }}>
                  Painel de Fontes — Riviera Beauty
                </strong>
              </div>
              <span style={{ fontSize: 12, color: mutedFg }}>
                {INSTALLED_FONTS.length} famílias instaladas no projeto
              </span>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            {(
              [
                ["all", "Todas"],
                ["albra", "Albra (Cliente)"],
                ["serif", "Serif / Display"],
                ["sans", "Sans / Corpo"],
              ] as const
            ).map(([key, label]) => {
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  style={{
                    padding: "7px 14px",
                    borderRadius: 999,
                    border: `1px solid ${active ? fgPage : cardBorder}`,
                    backgroundColor: active ? fgPage : "transparent",
                    color: active ? bgPage : fgPage,
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  {label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setUppercase((v) => !v)}
              style={{
                padding: "7px 14px",
                borderRadius: 999,
                border: `1px solid ${uppercase ? fgPage : cardBorder}`,
                backgroundColor: uppercase ? fgPage : "transparent",
                color: uppercase ? bgPage : fgPage,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              {uppercase ? "AA (MAIÚSCULA)" : "Aa (Normal)"}
            </button>

            <button
              type="button"
              onClick={() => setDarkPreview((v) => !v)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 14px",
                borderRadius: 999,
                border: `1px solid ${cardBorder}`,
                backgroundColor: cardBg,
                color: fgPage,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              {darkPreview ? <Sun size={14} /> : <Moon size={14} />}
              <span>{darkPreview ? "Fundo claro" : "Fundo escuro (Hero)"}</span>
            </button>
          </div>
        </div>

        {/* Barra de texto de teste + sliders */}
        <div
          style={{
            maxWidth: 1280,
            margin: "14px auto 0",
            display: "grid",
            gridTemplateColumns: "minmax(240px, 1fr) auto auto",
            gap: 16,
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input
              type="text"
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              placeholder="Digite qualquer frase para testar..."
              style={{
                flex: "1 1 260px",
                padding: "9px 14px",
                borderRadius: 10,
                border: `1px solid ${cardBorder}`,
                backgroundColor: cardBg,
                color: fgPage,
                fontSize: 13,
              }}
            />
            <button
              type="button"
              onClick={() => setSampleText(DEFAULT_HEADLINE)}
              style={{
                padding: "7px 11px",
                borderRadius: 8,
                border: `1px solid ${cardBorder}`,
                background: "transparent",
                color: mutedFg,
                fontSize: 11.5,
                cursor: "pointer",
              }}
            >
              Hero
            </button>
            <button
              type="button"
              onClick={() => setSampleText(DEFAULT_SECTION2)}
              style={{
                padding: "7px 11px",
                borderRadius: 8,
                border: `1px solid ${cardBorder}`,
                background: "transparent",
                color: mutedFg,
                fontSize: 11.5,
                cursor: "pointer",
              }}
            >
              Sessão 2
            </button>
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, margin: 0, fontWeight: 400 }}>
            <span style={{ color: mutedFg }}>Tamanho: {fontSize}px</span>
            <input
              type="range"
              min={26}
              max={84}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
            />
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, margin: 0, fontWeight: 400 }}>
            <span style={{ color: mutedFg }}>
              Tracking: {letterSpacing.toFixed(2)}em
            </span>
            <input
              type="range"
              min={-0.05}
              max={0.06}
              step={0.005}
              value={letterSpacing}
              onChange={(e) => setLetterSpacing(Number(e.target.value))}
            />
          </label>
        </div>
      </header>

      {/* Lista de amostras de fontes */}
      <main
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "32px clamp(20px, 4vw, 56px) 80px",
          display: "grid",
          gap: 20,
        }}
      >
        {visibleFonts.map((font) => {
          const activeIndex = selectedWeights[font.id] ?? (font.weights.findIndex((w) => w.weight === 400) >= 0 ? font.weights.findIndex((w) => w.weight === 400) : 0);
          const currentWeight = font.weights[activeIndex] ?? font.weights[0];

          return (
            <article
              key={font.id}
              style={{
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                borderRadius: 20,
                padding: "24px 28px",
                display: "flex",
                flexDirection: "column",
                gap: 18,
              }}
            >
              {/* Cabeçalho do card da fonte */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  paddingBottom: 14,
                  borderBottom: `1px solid ${cardBorder}`,
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
                      {font.name}
                    </h2>
                    <span
                      style={{
                        fontSize: 11,
                        padding: "3px 10px",
                        borderRadius: 999,
                        backgroundColor:
                          font.category === "albra"
                            ? "#405e38"
                            : darkPreview
                            ? "rgba(255,247,240,0.14)"
                            : "#ebe3ce",
                        color:
                          font.category === "albra"
                            ? "#fff7f0"
                            : fgPage,
                        letterSpacing: "0.03em",
                      }}
                    >
                      {font.badge}
                    </span>
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: mutedFg }}>
                    {font.note}
                  </p>
                </div>

                {/* Seletor de pesos disponíveis */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {font.weights.map((w, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={w.label}
                        type="button"
                        onClick={() =>
                          setSelectedWeights((prev) => ({ ...prev, [font.id]: idx }))
                        }
                        style={{
                          padding: "5px 11px",
                          borderRadius: 999,
                          border: `1px solid ${isSelected ? fgPage : cardBorder}`,
                          backgroundColor: isSelected ? fgPage : "transparent",
                          color: isSelected ? bgPage : fgPage,
                          fontSize: 11.5,
                          cursor: "pointer",
                        }}
                      >
                        {w.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preview grande (título) */}
              <div
                style={{
                  fontFamily: font.familyCss,
                  fontWeight: currentWeight.weight,
                  fontStyle: currentWeight.style ?? "normal",
                  fontSize: `${fontSize}px`,
                  lineHeight: 1.06,
                  letterSpacing: `${letterSpacing}em`,
                  textTransform: uppercase ? "uppercase" : "none",
                  wordBreak: "break-word",
                }}
              >
                {sampleText || DEFAULT_HEADLINE}
              </div>

              {/* Preview de parágrafo + alfabeto */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "minmax(260px, 1.4fr) minmax(200px, 1fr)",
                  gap: 20,
                  paddingTop: 12,
                  borderTop: `1px dashed ${cardBorder}`,
                }}
              >
                <p
                  style={{
                    margin: 0,
                    fontFamily: font.familyCss,
                    fontWeight: currentWeight.weight,
                    fontStyle: currentWeight.style ?? "normal",
                    fontSize: 16,
                    lineHeight: 1.55,
                    color: darkPreview
                      ? "rgba(255, 247, 240, 0.85)"
                      : "rgba(56, 39, 24, 0.85)",
                  }}
                >
                  {DEFAULT_BODY}
                </p>
                <div
                  style={{
                    fontFamily: font.familyCss,
                    fontWeight: currentWeight.weight,
                    fontStyle: currentWeight.style ?? "normal",
                    fontSize: 14,
                    lineHeight: 1.6,
                    color: mutedFg,
                  }}
                >
                  ABCDEFGHIJKLMNOPQRSTUVWXYZ
                  <br />
                  abcdefghijklmnopqrstuvwxyz
                  <br />
                  0123456789 — &amp; , . ! ?
                </div>
              </div>
            </article>
          );
        })}
      </main>
    </div>
  );
}
