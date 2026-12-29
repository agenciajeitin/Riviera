"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import {
  CONSULTATION_GOALS,
  ConsultationAnswers,
  ConsultationGoalId,
  FRESHA_ALL_SERVICES_URL,
  HAIR_LENGTH_OPTIONS,
  HAIR_TYPE_OPTIONS,
  HairLengthId,
  HairTypeId,
  RESTRICTION_OPTIONS,
  RIVIERA_SERVICES,
  RestrictionId,
  buildFreshaBookingUrl,
  getRecommendedServices,
} from "@/data/landing/rivieraServices";
import { InteractiveWindow } from "./InteractiveWindow";

const DIRECTORY_FILTERS = [
  { id: "all", label: "All (31)" },
  { id: "nanoplasty", label: "Nanoplasty" },
  { id: "keratin", label: "Brazilian Keratin" },
  { id: "botox", label: "Hair Botox" },
  { id: "frizz-control", label: "Frizz Control" },
  { id: "recovery", label: "Repair & Care" },
  { id: "haircut", label: "Haircut & Blowdry" },
  { id: "extensions", label: "Tape Extensions" },
  { id: "wash", label: "Pre / After Wash" },
] as const;

type DirectoryFilterId = (typeof DIRECTORY_FILTERS)[number]["id"];

function FreshaLogoIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 22 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d="M13.1 13.9s0-2.3-1.9-2.3H6.9v12.1H3V11.6H0V8.3h3V5.7C3 3.4 5.1 0 9.7 0s6.4 3.9 6.4 3.9l-3 2.1s-.8-2.5-3.3-2.5C8.7 3.5 7 4.4 7 6.2v2h6.1c2.7 0 3.4 2 3.4 2 1-2.4 4.6-2.1 5.3-2v3.1c-2.5-.2-4.8 1.2-4.8 4.1v8h-3.9z" />
    </svg>
  );
}

function HairTextureArt({ type }: { type: HairTypeId }) {
  if (type === "regular-thin") {
    return (
      <svg viewBox="0 0 200 54" width="160" height="44" fill="none" aria-hidden="true">
        <path
          d="M12 16 C 58 10, 142 22, 188 15"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M12 28 C 58 22, 142 34, 188 27"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M12 40 C 58 34, 142 46, 188 39"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.45"
        />
      </svg>
    );
  }
  if (type === "regular-thick") {
    return (
      <svg viewBox="0 0 200 54" width="160" height="44" fill="none" aria-hidden="true">
        <path
          d="M10 15 Q 35 6, 60 15 T 110 15 T 160 15 T 190 15"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M10 28 Q 35 19, 60 28 T 110 28 T 160 28 T 190 28"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M10 41 Q 35 32, 60 41 T 110 41 T 160 41 T 190 41"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          opacity="0.5"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 54" width="160" height="44" fill="none" aria-hidden="true">
      <path
        d="M12 16 c 6 -9, 14 -9, 20 0 s 14 9, 20 0 s 14 -9, 20 0 s 14 9, 20 0 s 14 -9, 20 0 s 14 9, 20 0 s 14 -9, 20 0 s 14 9, 18 0"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M12 31 c 6 -9, 14 -9, 20 0 s 14 9, 20 0 s 14 -9, 20 0 s 14 9, 20 0 s 14 -9, 20 0 s 14 9, 20 0 s 14 -9, 20 0 s 14 9, 18 0"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M12 44 c 6 -8, 14 -8, 20 0 s 14 8, 20 0 s 14 -8, 20 0 s 14 8, 20 0 s 14 -8, 20 0 s 14 8, 20 0 s 14 -8, 20 0 s 14 8, 18 0"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}

/** Minimalist back-view silhouette with animated length indicator line */
function HairLengthSilhouette({ activeLength }: { activeLength: HairLengthId }) {
  const activeOption =
    HAIR_LENGTH_OPTIONS.find((l) => l.id === activeLength) ?? HAIR_LENGTH_OPTIONS[3];
  const lineY = Math.round((activeOption.yPercent / 100) * 320);

  return (
    <div className="rv-silhouette-box">
      <svg
        viewBox="0 0 240 330"
        className="rv-silhouette-svg"
        fill="none"
        aria-label={`Hair length visual guide: ${activeOption.label}`}
      >
        <circle cx="120" cy="110" r="96" stroke="rgba(255,247,240,0.08)" strokeWidth="1" />
        <ellipse
          cx="120"
          cy="58"
          rx="28"
          ry="34"
          stroke="rgba(255,247,240,0.38)"
          strokeWidth="1.5"
        />
        <path
          d="M107 88 C 107 100, 102 108, 86 113 C 68 118, 56 130, 52 152 L 46 210 M133 88 C 133 100, 138 108, 154 113 C 172 118, 184 130, 188 152 L 194 210"
          stroke="rgba(255,247,240,0.34)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M72 145 C 76 190, 82 222, 80 250 C 78 272, 70 296, 68 318 M168 145 C 164 190, 158 222, 160 250 C 162 272, 170 296, 172 318"
          stroke="rgba(255,247,240,0.22)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        <path
          d={`M 90 52 C 88 22, 152 22, 150 52 C 154 90, 158 ${Math.max(
            98,
            lineY - 12
          )}, 150 ${lineY} C 132 ${lineY + 8}, 108 ${lineY + 8}, 90 ${lineY} C 82 ${Math.max(
            98,
            lineY - 12
          )}, 86 90, 90 52 Z`}
          fill="url(#rvHairGrad)"
          stroke="rgba(226,205,168,0.55)"
          strokeWidth="1.2"
          style={{ transition: "all 0.4s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />

        {HAIR_LENGTH_OPTIONS.filter((o) => o.id !== "fringe").map((opt) => {
          const y = Math.round((opt.yPercent / 100) * 320);
          const isCurrent = opt.id === activeLength;
          return (
            <g key={opt.id}>
              <line
                x1={isCurrent ? 20 : 178}
                x2={isCurrent ? 220 : 196}
                y1={y}
                y2={y}
                stroke={isCurrent ? "#e2cda8" : "rgba(255,247,240,0.2)"}
                strokeWidth={isCurrent ? 1.8 : 1}
                strokeDasharray={isCurrent ? "none" : "3 3"}
              />
              {isCurrent && <circle cx="20" cy={y} r="4" fill="#e2cda8" />}
              {isCurrent && <circle cx="220" cy={y} r="4" fill="#e2cda8" />}
            </g>
          );
        })}

        {activeLength === "fringe" && (
          <g>
            <line x1="20" x2="220" y1={lineY} y2={lineY} stroke="#e2cda8" strokeWidth="1.8" />
            <circle cx="20" cy={lineY} r="4" fill="#e2cda8" />
            <circle cx="220" cy={lineY} r="4" fill="#e2cda8" />
          </g>
        )}

        <defs>
          <linearGradient
            id="rvHairGrad"
            x1="120"
            y1="24"
            x2="120"
            y2="310"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="rgba(226,205,168,0.34)" />
            <stop offset="55%" stopColor="rgba(182,148,96,0.22)" />
            <stop offset="100%" stopColor="rgba(226,205,168,0.42)" />
          </linearGradient>
        </defs>
      </svg>

      <span className="rv-silhouette-caption">{activeOption.label}</span>
    </div>
  );
}

export interface ServiceConsultationWindowProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ServiceConsultationWindow({
  isOpen,
  onClose,
}: ServiceConsultationWindowProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [directoryCategory, setDirectoryCategory] = useState<DirectoryFilterId>("all");
  const [hoveredGoalIdx, setHoveredGoalIdx] = useState<number | null>(null);
  const [hoveredLength, setHoveredLength] = useState<HairLengthId | null>(null);

  const expandedGoalIdx = hoveredGoalIdx ?? 0;

  const [answers, setAnswers] = useState<ConsultationAnswers>({
    goal: null,
    hairType: null,
    length: null,
    returningNanoplasty: false,
    restrictions: [],
  });

  const isSearching = searchQuery.trim().length > 0;
  const isSearchExpanded = searchOpen || isSearching;
  const effectiveView: "guided" | "directory" = isSearching ? "directory" : "guided";

  useEffect(() => {
    if (searchOpen) {
      const raf = window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [searchOpen]);

  const filteredDirectory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RIVIERA_SERVICES.filter((svc) => {
      if (directoryCategory !== "all") {
        if (directoryCategory === "nanoplasty") {
          if (
            svc.categorySlug !== "nanoplasty" &&
            svc.categorySlug !== "touch-up" &&
            svc.categorySlug !== "afro-nanoplasty"
          ) {
            return false;
          }
        } else if (directoryCategory === "haircut") {
          if (svc.categorySlug !== "haircut" && svc.categorySlug !== "blowdry") {
            return false;
          }
        } else if (svc.categorySlug !== directoryCategory) {
          return false;
        }
      }
      if (!q) return true;
      const haystack = `${svc.name} ${svc.shortName} ${svc.category} ${svc.summary} ${svc.keywords.join(
        " "
      )}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, directoryCategory]);

  const getLengthPricePreview = (lenId: HairLengthId): string | null => {
    if (!answers.goal || !answers.hairType) return null;
    const preview = getRecommendedServices({
      ...answers,
      length: lenId,
    });
    return preview.primary.displayPrice;
  };

  const recommendation = useMemo(() => {
    if (step !== 5 && !answers.goal) return null;
    return getRecommendedServices(answers);
  }, [answers, step]);

  const handleSelectGoal = (goalId: ConsultationGoalId) => {
    setAnswers((prev) => ({
      ...prev,
      goal: goalId,
      returningNanoplasty: goalId === "straight" ? prev.returningNanoplasty : false,
    }));
    setStep(2);
  };

  const handleSelectHairType = (typeId: HairTypeId) => {
    setAnswers((prev) => ({
      ...prev,
      hairType: typeId,
      length:
        typeId === "coarse-afro" && prev.length === "fringe" ? "shoulder" : prev.length,
    }));
    setStep(3);
  };

  const handleSelectLength = (lenId: HairLengthId) => {
    setAnswers((prev) => ({ ...prev, length: lenId }));
    setStep(4);
  };

  const toggleRestriction = (id: RestrictionId) => {
    setAnswers((prev) => ({
      ...prev,
      restrictions: prev.restrictions.includes(id)
        ? prev.restrictions.filter((item) => item !== id)
        : [...prev.restrictions, id],
    }));
  };

  const resetConsultation = () => {
    setAnswers({
      goal: null,
      hairType: null,
      length: null,
      returningNanoplasty: false,
      restrictions: [],
    });
    setStep(1);
    setSearchQuery("");
  };

  const selectedGoalObj = CONSULTATION_GOALS.find((g) => g.id === answers.goal);
  const selectedTypeObj = HAIR_TYPE_OPTIONS.find((t) => t.id === answers.hairType);
  const selectedLengthObj = HAIR_LENGTH_OPTIONS.find((l) => l.id === answers.length);

  const availableLengths = HAIR_LENGTH_OPTIONS.filter((opt) => {
    if (opt.id !== "fringe") return true;
    return (
      answers.hairType !== "coarse-afro" &&
      (answers.goal === "straight" || answers.goal === "smooth")
    );
  });

  const activeSilhouetteLength: HairLengthId =
    hoveredLength ?? answers.length ?? "mid-back";

  const stepsMeta = [
    {
      num: 1 as const,
      label: "Your Goal",
      done: step !== 1 && Boolean(answers.goal),
      unlocked: true,
      detail: selectedGoalObj?.title,
    },
    {
      num: 2 as const,
      label: "Hair Type",
      done: step !== 2 && Boolean(answers.hairType),
      unlocked: Boolean(answers.goal),
      detail: selectedTypeObj?.label.split("—")[0]?.trim(),
    },
    {
      num: 3 as const,
      label: "Length",
      done: step !== 3 && Boolean(answers.length),
      unlocked: Boolean(answers.hairType),
      detail: selectedLengthObj?.shortLabel,
    },
    {
      num: 4 as const,
      label: "Hair Notes",
      done: step === 5,
      unlocked: Boolean(answers.length),
      detail: answers.returningNanoplasty ? "Returning client" : undefined,
    },
    {
      num: 5 as const,
      label: "Your Match",
      done: false,
      unlocked: Boolean(answers.length),
      detail: undefined,
    },
  ];

  return (
    <InteractiveWindow
      isOpen={isOpen}
      onClose={onClose}
      title="Riviera Beauty — Service Consultation"
      showCloseButton={false}
    >
      <div
        className={`rv-services__window-content${
          effectiveView === "guided" && step === 1 ? " is-fit" : ""
        }`}
      >
        {/* ─── BARRA SUPERIOR: TÍTULO À ESQUERDA + BUSCA EXPANSÍVEL E OPEN FRESHA À DIREITA ─── */}
        <div className="rv-services__toolbar">
          <h2
            className="rv-services__bar-title"
            onClick={() => {
              if (isSearching) {
                setSearchQuery("");
                setSearchOpen(false);
              }
            }}
          >
            Discover Your Treatment
          </h2>

          <div className="rv-services__toolbar-actions">
            <div
              className={`rv-services__search-wrap${isSearchExpanded ? " is-open" : ""}`}
            >
              {!isSearchExpanded ? (
                <button
                  type="button"
                  className="rv-services__search-trigger"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Search services"
                  title="Search services"
                >
                  <Search size={15} aria-hidden="true" />
                </button>
              ) : (
                <>
                  <Search size={14} className="rv-services__search-icon" aria-hidden="true" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onBlur={() => {
                      if (!searchQuery.trim()) {
                        setSearchOpen(false);
                      }
                    }}
                    placeholder="Search any service by name (e.g. Nanoplasty, Keratin, Botox...)"
                    className="rv-services__search-input"
                    aria-label="Search Riviera Beauty services by name"
                  />
                  <button
                    type="button"
                    className="rv-services__search-clear"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setSearchQuery("");
                      setSearchOpen(false);
                    }}
                    aria-label="Close search"
                  >
                    <X size={12} />
                  </button>
                </>
              )}
            </div>

            <a
              href={FRESHA_ALL_SERVICES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rv-services__all-fresha"
              title="Open the complete Riviera Beauty menu on Fresha with nothing pre-selected"
            >
              <FreshaLogoIcon size={13} />
              <span>Open Fresha</span>
            </a>

            <button
              type="button"
              className="rv-services__icon-btn"
              onClick={onClose}
              aria-label="Close service consultation"
              title="Close (Esc)"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* ─── MODO 1: CONSULTA STEP-BY-STEP ─── */}
        {effectiveView === "guided" && (
          <>
            <nav className="rv-stepper" aria-label="Consultation progress">
              {stepsMeta.map((item) => {
                const isActive = step === item.num;

                if (isActive) {
                  return (
                    <button
                      key={item.num}
                      type="button"
                      className="rv-stepper__active"
                      aria-current="step"
                    >
                      <span className="rv-stepper__num">{item.num}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                }

                if (item.done) {
                  return (
                    <button
                      key={item.num}
                      type="button"
                      className="rv-stepper__check"
                      onClick={() => setStep(item.num)}
                      title={item.detail ? `${item.label} · ${item.detail}` : item.label}
                      aria-label={`Return to ${item.label}${item.detail ? `: ${item.detail}` : ""}`}
                    >
                      <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                    </button>
                  );
                }

                return (
                  <button
                    key={item.num}
                    type="button"
                    disabled={!item.unlocked}
                    className={`rv-stepper__upcoming${item.unlocked ? " is-unlocked" : ""}`}
                    onClick={() => item.unlocked && setStep(item.num)}
                  >
                    <span className="rv-stepper__num rv-stepper__num--muted">{item.num}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {step === 1 && (
              <div key="step-1" className="rv-stage">
                <div className="rv-stage__top">
                  <h3 className="rv-stage__question">
                    What does your hair need most right now?
                  </h3>
                </div>

                <div
                  className="rv-goals-accordion"
                  onMouseLeave={() => setHoveredGoalIdx(null)}
                >
                  {CONSULTATION_GOALS.map((goal, idx) => {
                    const isExpanded = expandedGoalIdx === idx;
                    return (
                      <button
                        key={goal.id}
                        type="button"
                        onMouseEnter={() => setHoveredGoalIdx(idx)}
                        onFocus={() => setHoveredGoalIdx(idx)}
                        onClick={() => handleSelectGoal(goal.id)}
                        className={`rv-goal-card${isExpanded ? " is-expanded" : ""}${
                          answers.goal === goal.id ? " is-selected" : ""
                        }`}
                      >
                        <img
                          src={goal.image}
                          alt={goal.title}
                          className="rv-goal-card__img"
                          style={{ objectPosition: goal.imagePosition ?? "center" }}
                        />
                        <div className="rv-goal-card__scrim" aria-hidden="true" />

                        <span className="rv-goal-card__top-arrow" aria-hidden="true">
                          <ArrowRight size={17} />
                        </span>

                        <span className="rv-goal-card__collapsed-title" aria-hidden={isExpanded}>
                          {goal.collapsedLines.map((line) => (
                            <span key={line} className="rv-goal-card__collapsed-line">
                              {line}
                            </span>
                          ))}
                        </span>

                        <div className="rv-goal-card__body">
                          <span className="rv-goal-card__eyebrow">{goal.eyebrow}</span>
                          <h4 className="rv-goal-card__question">{goal.question}</h4>
                          <span className="rv-goal-card__outcome">{goal.outcome}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div key="step-2" className="rv-stage">
                <div className="rv-stage__top">
                  <h3 className="rv-stage__question">
                    How would you describe your natural hair type?
                  </h3>
                </div>

                <div className="rv-type-grid">
                  {HAIR_TYPE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectHairType(opt.id)}
                      className={`rv-type-card${answers.hairType === opt.id ? " is-selected" : ""}`}
                    >
                      <div className="rv-type-card__art">
                        <HairTextureArt type={opt.id} />
                      </div>
                      <span className="rv-type-card__badge">{opt.badge}</span>
                      <h4 className="rv-type-card__title">{opt.label}</h4>
                      <p className="rv-type-card__sub">{opt.subtitle}</p>
                      <p className="rv-type-card__detail">{opt.detail}</p>
                    </button>
                  ))}
                </div>

                <div className="rv-stage__footer">
                  <button type="button" className="rv-btn-secondary" onClick={() => setStep(1)}>
                    <ArrowLeft size={15} />
                    <span>Back to Goal</span>
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div key="step-3" className="rv-stage">
                <div className="rv-stage__top">
                  <h3 className="rv-stage__question">Where does your hair currently reach?</h3>
                </div>

                <div className="rv-length-layout">
                  <HairLengthSilhouette activeLength={activeSilhouetteLength} />

                  <div className="rv-length-list">
                    {availableLengths.map((opt) => {
                      const previewPrice = getLengthPricePreview(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onMouseEnter={() => setHoveredLength(opt.id)}
                          onMouseLeave={() => setHoveredLength(null)}
                          onFocus={() => setHoveredLength(opt.id)}
                          onClick={() => handleSelectLength(opt.id)}
                          className={`rv-length-btn${
                            answers.length === opt.id ? " is-selected" : ""
                          }`}
                        >
                          <div>
                            <span className="rv-length-btn__name">{opt.label}</span>
                            <span className="rv-length-btn__hint">{opt.hint}</span>
                          </div>
                          {previewPrice && (
                            <span className="rv-length-btn__price">{previewPrice}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rv-stage__footer">
                  <button type="button" className="rv-btn-secondary" onClick={() => setStep(2)}>
                    <ArrowLeft size={15} />
                    <span>Back to Hair Type</span>
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div key="step-4" className="rv-stage">
                <div className="rv-stage__top">
                  <h3 className="rv-stage__question">
                    Any important details before we match your ritual?
                  </h3>
                </div>

                <div className="rv-notes-grid">
                  {(answers.goal === "straight" || answers.goal === "smooth") && (
                    <div>
                      <h4 className="rv-notes-block__title">
                        Have you had a Nanoplasty at Riviera Beauty within the last 8 months?
                      </h4>
                      <div className="rv-returning-row">
                        <button
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, returningNanoplasty: false }))
                          }
                          className={`rv-choice-card${
                            answers.returningNanoplasty === false ? " is-selected" : ""
                          }`}
                        >
                          <div className="rv-choice-card__head">
                            <span>No — First time (or over 8 months ago)</span>
                            {answers.returningNanoplasty === false && <Check size={16} />}
                          </div>
                          <p className="rv-choice-card__desc">
                            Matches Full Application for complete root-to-tip transformation.
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, returningNanoplasty: true }))
                          }
                          className={`rv-choice-card${
                            answers.returningNanoplasty === true ? " is-selected" : ""
                          }`}
                        >
                          <div className="rv-choice-card__head">
                            <span>Yes — Returning Riviera client (within 8 months)</span>
                            {answers.returningNanoplasty === true && <Check size={16} />}
                          </div>
                          <p className="rv-choice-card__desc">
                            Unlocks exclusive Touch-Up Nanoplasty pricing (saves AU$ 100+).
                          </p>
                        </button>
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 className="rv-notes-block__title">
                      Select any hair conditions or preferences that apply{" "}
                      <span style={{ opacity: 0.55, fontSize: "0.75em" }}>(optional)</span>
                    </h4>
                    <div className="rv-restrictions-grid">
                      {RESTRICTION_OPTIONS.map((opt) => {
                        const checked = answers.restrictions.includes(opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => toggleRestriction(opt.id)}
                            className={`rv-choice-card${checked ? " is-selected" : ""}`}
                          >
                            <div className="rv-choice-card__head">
                              <span>{opt.label}</span>
                              {checked && <Check size={16} />}
                            </div>
                            <p className="rv-choice-card__desc">{opt.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="rv-stage__footer">
                  <button type="button" className="rv-btn-secondary" onClick={() => setStep(3)}>
                    <ArrowLeft size={15} />
                    <span>Back to Length</span>
                  </button>

                  <button type="button" className="rv-btn-primary" onClick={() => setStep(5)}>
                    <span>See My Personalised Treatments</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {step === 5 && recommendation && (
              <div key="step-5" className="rv-stage">
                <div className="rv-results-summary">
                  <div className="rv-results-pills">
                    {selectedGoalObj && (
                      <span className="rv-results-pill">{selectedGoalObj.title}</span>
                    )}
                    {selectedTypeObj && (
                      <span className="rv-results-pill">{selectedTypeObj.label}</span>
                    )}
                    {selectedLengthObj && (
                      <span className="rv-results-pill">{selectedLengthObj.label}</span>
                    )}
                    {answers.returningNanoplasty && (
                      <span className="rv-results-pill">Returning Client (&lt; 8 mo)</span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="rv-btn-secondary"
                    onClick={resetConsultation}
                    style={{ padding: "8px 14px", fontSize: "12px" }}
                  >
                    <RotateCcw size={13} />
                    <span>Start Over</span>
                  </button>
                </div>

                {recommendation.restrictionCallouts.map((msg) => (
                  <div key={msg} className="rv-callout-banner">
                    <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{msg}</span>
                  </div>
                ))}

                <article className="rv-best-card">
                  <div className="rv-best-card__media">
                    <img
                      src={recommendation.primary.service.image}
                      alt={recommendation.primary.service.name}
                      className="rv-best-card__img"
                    />
                    {recommendation.primary.service.rating && (
                      <span className="rv-best-card__rating">
                        <Star size={13} fill="#e2cda8" color="#e2cda8" />
                        {recommendation.primary.service.rating.score} (
                        {recommendation.primary.service.rating.count} reviews)
                      </span>
                    )}
                  </div>

                  <div className="rv-best-card__content">
                    <span className="rv-best-card__badge">{recommendation.primary.badge}</span>
                    <h3 className="rv-best-card__title">
                      {recommendation.primary.service.name}
                    </h3>
                    <p className="rv-best-card__reason">{recommendation.primary.reason}</p>

                    <div className="rv-matched-box">
                      <div>
                        <span className="rv-matched-box__label">Matched for your hair</span>
                        <span className="rv-matched-box__option">
                          {recommendation.primary.matchedVariant?.label ??
                            selectedLengthObj?.label ??
                            "Standard Session"}
                        </span>
                      </div>

                      <div className="rv-matched-box__meta">
                        <span className="rv-matched-box__price">
                          {recommendation.primary.displayPrice}
                        </span>
                        <span className="rv-matched-box__dur">
                          <Clock
                            size={13}
                            style={{ display: "inline", verticalAlign: "-2px", marginRight: 4 }}
                          />
                          {recommendation.primary.displayDuration}
                        </span>
                      </div>
                    </div>

                    <ul className="rv-best-card__highlights">
                      {recommendation.primary.service.highlights.map((h) => (
                        <li key={h}>
                          <Check size={14} color="#e2cda8" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="rv-best-card__cta-row">
                      <a
                        href={recommendation.primary.bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rv-fresha-cta"
                      >
                        <span>Book this treatment on Fresha</span>
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                      <span className="rv-fresha-hint">{recommendation.primary.bookingHint}</span>
                    </div>

                    {recommendation.primary.extraNotes.map((note) => (
                      <p key={note} className="rv-best-card__note">
                        Note: {note}
                      </p>
                    ))}
                  </div>
                </article>

                <h4 className="rv-subhead">Other great options for your hair</h4>
                <div className="rv-alt-grid">
                  {recommendation.alternatives.map((alt) => (
                    <article key={alt.service.id} className="rv-alt-card">
                      <div>
                        <span className="rv-alt-card__badge">{alt.badge}</span>
                        <h5 className="rv-alt-card__title">{alt.service.shortName}</h5>
                        <p className="rv-alt-card__reason">{alt.reason}</p>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        <div className="rv-alt-card__price-row">
                          <span className="rv-alt-card__price">{alt.displayPrice}</span>
                          <span className="rv-alt-card__dur">
                            {alt.matchedVariant ? `${alt.matchedVariant.label} · ` : ""}
                            {alt.displayDuration}
                          </span>
                        </div>

                        <a
                          href={alt.bookingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rv-alt-card__cta"
                        >
                          <span>Select on Fresha</span>
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>

                <h4 className="rv-subhead">Exclusive treatment add-ons</h4>
                <div className="rv-addons-strip">
                  {recommendation.addons.map((addon) => (
                    <a
                      key={addon.id}
                      href={buildFreshaBookingUrl(addon.offerItemId, addon.directOfferItems)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rv-addon-item"
                    >
                      <div>
                        <span className="rv-addon-item__name">{addon.shortName}</span>
                        <span className="rv-addon-item__meta">
                          AU$ {addon.startingPriceAud} · {addon.durationSummary}
                        </span>
                      </div>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  ))}
                </div>

                <div className="rv-stage__footer">
                  <button type="button" className="rv-btn-secondary" onClick={() => setStep(4)}>
                    <ArrowLeft size={15} />
                    <span>Adjust Answers</span>
                  </button>

                  <a
                    href={FRESHA_ALL_SERVICES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rv-btn-secondary"
                    style={{ textDecoration: "none" }}
                  >
                    <span>Open full Fresha menu (nothing selected)</span>
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            )}
          </>
        )}

        {/* ─── MODO 2: BUSCA INSTANTÂNEA / DIRETÓRIO DE TODOS OS 31 SERVIÇOS ─── */}
        {effectiveView === "directory" && (
          <div className="rv-stage">
            <div className="rv-stage__top">
              <h3 className="rv-stage__question">
                {isSearching
                  ? `Results for “${searchQuery.trim()}”`
                  : "Browse every Riviera Beauty service"}
              </h3>
            </div>

            <div className="rv-directory__chips">
              {DIRECTORY_FILTERS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setDirectoryCategory(cat.id)}
                  className={`rv-directory__chip${
                    directoryCategory === cat.id ? " is-active" : ""
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {filteredDirectory.length === 0 ? (
              <div style={{ padding: "36px 0", textAlign: "center" }}>
                <p style={{ margin: "0 0 16px", opacity: 0.72 }}>
                  No services matched “{searchQuery}”. Try searching for Nanoplasty, Keratin,
                  Botox, Frizz, Recovery, Haircut or Blowdry.
                </p>
                <a
                  href={FRESHA_ALL_SERVICES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rv-btn-primary"
                >
                  <span>Open Full Fresha Menu</span>
                  <ArrowUpRight size={15} />
                </a>
              </div>
            ) : (
              <div className="rv-directory__list">
                {filteredDirectory.map((svc) => (
                  <div key={svc.id} className="rv-directory__item">
                    <div>
                      <span className="rv-directory__cat">{svc.category}</span>
                      <h4 className="rv-directory__name">{svc.name}</h4>
                      <span className="rv-directory__meta">
                        {svc.hasVariants ? "From " : ""}AU$ {svc.startingPriceAud} ·{" "}
                        {svc.durationSummary}
                        {svc.longevity ? ` · ${svc.longevity}` : ""}
                      </span>
                    </div>

                    <a
                      href={buildFreshaBookingUrl(svc.offerItemId, svc.directOfferItems)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rv-directory__book"
                    >
                      <span>Book</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </div>
                ))}
              </div>
            )}

            <div className="rv-stage__footer">
              <button
                type="button"
                className="rv-btn-secondary"
                onClick={() => {
                  setSearchQuery("");
                }}
              >
                <Sparkles size={14} />
                <span>Discover Your Treatment</span>
              </button>

              <a
                href={FRESHA_ALL_SERVICES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rv-btn-primary"
              >
                <span>View All Services on Fresha</span>
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        )}
      </div>
    </InteractiveWindow>
  );
}
