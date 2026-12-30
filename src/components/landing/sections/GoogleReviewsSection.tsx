"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";
import { ArrowRight } from "lucide-react";
import {
  GOOGLE_REVIEWS_SUMMARY,
  GoogleReviewItem,
  RIVIERA_GOOGLE_REVIEWS,
} from "@/data/landing/rivieraReviews";
import { restoreKerning } from "@/lib/animations/splitText";
import { GoogleGIcon, GoogleWordmark } from "../ui/GoogleLogoSvg";
import "@/styles/landing/reviews.css";

/** Estrela cheia arredondada no estilo oficial dos cards de avaliação do Google */
function GoogleStarIcon({ size = 14, filled = true }: { size?: number; filled?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M9.15 2.32a.92.92 0 0 1 1.7 0l1.79 4.22a.92.92 0 0 0 .77.56l4.57.39a.92.92 0 0 1 .52 1.62l-3.47 3a.92.92 0 0 0-.3.91l1.04 4.46a.92.92 0 0 1-1.37 1l-3.93-2.37a.92.92 0 0 0-.94 0l-3.93 2.37a.92.92 0 0 1-1.37-1l1.04-4.46a.92.92 0 0 0-.3-.91l-3.47-3a.92.92 0 0 1 .52-1.62l4.57-.39a.92.92 0 0 0 .77-.56l1.79-4.22Z"
        fill={filled ? "#FBBC04" : "#DADCE0"}
      />
    </svg>
  );
}

function GoogleStars({ rating, size }: { rating: number; size: number }) {
  return (
    <span
      className="rv-reviews__stars"
      role="img"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, idx) => (
        <GoogleStarIcon key={idx} size={size} filled={idx < Math.round(rating)} />
      ))}
    </span>
  );
}

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "R"
  );
}

interface ReviewCardProps {
  item: GoogleReviewItem;
  onCardEnter: () => void;
  onCardLeave: () => void;
}

function GoogleReviewCard({ item, onCardEnter, onCardLeave }: ReviewCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showAvatarImg = Boolean(item.avatarUrl) && !imgFailed;

  return (
    <article
      className={`rv-reviews__card rv-reviews__card--${item.slot}`}
      onMouseEnter={onCardEnter}
      onMouseLeave={onCardLeave}
    >
      <div className="rv-reviews__card-head">
        <div
          className="rv-reviews__avatar"
          style={showAvatarImg ? undefined : { backgroundColor: item.avatarBg ?? "#1a73e8" }}
          aria-hidden="true"
        >
          {showAvatarImg ? (
            <img
              src={item.avatarUrl}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="rv-reviews__avatar-img"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <span className="rv-reviews__avatar-initials">{getInitials(item.author)}</span>
          )}
        </div>

        <div className="rv-reviews__card-identity">
          <h3 className="rv-reviews__author">{item.author}</h3>
          <GoogleStars rating={item.rating} size={14} />
        </div>
      </div>

      {/* Comentário completo sem corte */}
      <p className="rv-reviews__quote">{item.quote}</p>

      {/* Assunto do comentário em chip, como os filtros do Google, e o G no canto */}
      <div className="rv-reviews__card-foot">
        <span className="rv-reviews__topic-tag">{item.topic}</span>
        <GoogleGIcon size={22} className="rv-reviews__google-mark" />
      </div>
    </article>
  );
}

interface GoogleReviewsApiPayload {
  source: "google" | "fallback";
  rating: string;
  totalCount: string;
  googleUrl: string;
  reviews: GoogleReviewItem[];
}

export function GoogleReviewsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const marqueeTweenRef = useRef<gsap.core.Tween | null>(null);

  const [reviews, setReviews] = useState<GoogleReviewItem[]>(RIVIERA_GOOGLE_REVIEWS);
  const [summaryRating, setSummaryRating] = useState(GOOGLE_REVIEWS_SUMMARY.rating);
  const [summaryCount, setSummaryCount] = useState(GOOGLE_REVIEWS_SUMMARY.totalCount);
  const [googleUrl, setGoogleUrl] = useState(GOOGLE_REVIEWS_SUMMARY.googleUrl);

  // Busca as avaliações mais recentes do Google via API server-side (com cache de 6h + fallback automático)
  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/google-reviews", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GoogleReviewsApiPayload | null) => {
        if (!data || !Array.isArray(data.reviews) || data.reviews.length === 0) return;
        const onlyPhotoFiveStar = data.reviews
          .filter((rev) => rev.rating === 5 && Boolean(rev.avatarUrl))
          .slice(0, 8)
          .map((rev, idx) => ({
            ...rev,
            slot: ((idx % 8) + 1) as GoogleReviewItem["slot"],
          }));

        if (onlyPhotoFiveStar.length > 0) {
          setReviews(onlyPhotoFiveStar);
        }
        if (data.source === "google") {
          if (data.rating) setSummaryRating(data.rating);
          if (data.totalCount) setSummaryCount(data.totalCount);
          if (data.googleUrl) setGoogleUrl(data.googleUrl);
        }
      })
      .catch(() => {
        // Mantém fallback curado silenciosamente em caso de rede/abort
      });

    return () => controller.abort();
  }, []);

  const handleCardEnter = () => {
    const tween = marqueeTweenRef.current;
    if (!tween) return;
    gsap.to(tween, { timeScale: 0.08, duration: 0.45, ease: "power2.out", overwrite: true });
  };

  const handleCardLeave = () => {
    const tween = marqueeTweenRef.current;
    if (!tween) return;
    gsap.to(tween, { timeScale: 1, duration: 0.55, ease: "power2.out", overwrite: true });
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const blurEls = Array.from(
      section.querySelectorAll<HTMLElement>(".rv-reviews__blur-text")
    );
    const splits: SplitType[] = [];
    const allChars: HTMLElement[] = [];

    blurEls.forEach((el) => {
      const split = new SplitType(el, { types: ["words", "chars"] });
      splits.push(split);
      if (split.chars) {
        allChars.push(...split.chars);
      }
    });

    const eyebrow = section.querySelector<HTMLElement>(".rv-reviews__eyebrow");
    const summaryStars = section.querySelectorAll(".rv-reviews__summary svg");
    const ctaWrap = section.querySelector<HTMLElement>(".rv-reviews__cta-wrap");
    const tracks = Array.from(
      section.querySelectorAll<HTMLElement>(".rv-reviews__track")
    );

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      if (eyebrow) {
        gsap.set(eyebrow, { opacity: 0, y: 16, filter: "blur(6px)" });
      }
      if (allChars.length > 0) {
        gsap.set(allChars, { opacity: 0, y: 18, filter: "blur(10px)" });
      }
      gsap.set(summaryStars, { scale: 0, transformOrigin: "50% 50%" });
      if (ctaWrap) {
        gsap.set(ctaWrap, { opacity: 0, y: 14, filter: "blur(6px)" });
      }

      // No fim, o título volta a ser texto corrido
      const revealTl = gsap.timeline({
        paused: true,
        onComplete: () => splits.forEach((split) => split.revert()),
      });
      if (eyebrow) {
        revealTl.to(
          eyebrow,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.72,
            ease: "power3.out",
            clearProps: "filter",
          },
          0
        );
      }
      if (allChars.length > 0) {
        revealTl.to(
          allChars,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.85,
            stagger: { amount: 0.55, from: "start" },
            ease: "power2.out",
            clearProps: "filter",
          },
          0.1
        );
      }
      if (ctaWrap) {
        revealTl.to(
          ctaWrap,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.65,
            ease: "power3.out",
            clearProps: "filter",
          },
          0.62
        );
      }
      revealTl.to(
        summaryStars,
        { scale: 1, duration: 0.5, stagger: 0.07, ease: "back.out(2.4)" },
        0.74
      );

      const trigger = ScrollTrigger.create({
        trigger: section.querySelector(".rv-reviews__center") ?? section,
        start: "top 82%",
        once: true,
        onEnter: () => {
          blurEls.forEach((el, idx) => restoreKerning(el, splits[idx].chars));
          revealTl.play();
        },
      });

      if (trigger.progress > 0) {
        revealTl.progress(1);
      }
    }, sectionRef);

    // Loop vertical contínuo dos cards flutuantes no desktop/tablet
    mm.add("(min-width: 768px)", () => {
      if (tracks.length === 0) return;

      const tween = gsap.fromTo(
        tracks,
        { yPercent: 0 },
        {
          yPercent: -100,
          duration: 38,
          ease: "none",
          repeat: -1,
        }
      );
      marqueeTweenRef.current = tween;

      const visTrigger = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onEnter: () => tween.play(),
        onEnterBack: () => tween.play(),
        onLeave: () => tween.pause(),
        onLeaveBack: () => tween.pause(),
      });

      if (!visTrigger.isActive) {
        tween.pause();
      }

      return () => {
        visTrigger.kill();
        tween.kill();
        marqueeTweenRef.current = null;
      };
    });

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }

    return () => {
      cancelled = true;
      mm.revert();
      splits.forEach((s) => s.revert());
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="reviews"
      className="rv-reviews section nav--dark"
      aria-label="Google Reviews: Riviera Beauty Sydney"
    >
      {/* Fundo da Riviera: título, nota e botão */}
      <div className="rv-reviews__center">
        <p className="rv-reviews__eyebrow">
          {GOOGLE_REVIEWS_SUMMARY.eyebrow[0]} <GoogleWordmark className="rv-reviews__wordmark" />{" "}
          {GOOGLE_REVIEWS_SUMMARY.eyebrow[1]}
        </p>

        <h2 className="rv-reviews__heading">
          {GOOGLE_REVIEWS_SUMMARY.headlineLines.map((line) => (
            <span
              key={line}
              className="rv-reviews__heading-line rv-reviews__blur-text"
            >
              {line}
            </span>
          ))}
        </h2>

        <div className="rv-reviews__cta-wrap">
          <p className="rv-reviews__summary">
            <span className="rv-reviews__score" aria-hidden="true">
              {summaryRating}
            </span>
            <GoogleStars rating={Number(summaryRating)} size={17} />
            <span className="rv-reviews__count">{summaryCount} reviews</span>
          </p>

          <a
            href={googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rv-services-stage__btn rv-services-stage__btn--primary"
          >
            <span>Read all reviews on Google</span>
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Cards do Google por cima, subindo espalhados em loop contínuo */}
      <div className="rv-reviews__marquee">
        <div className="rv-reviews__track">
          {reviews.map((item) => (
            <GoogleReviewCard
              key={item.id}
              item={item}
              onCardEnter={handleCardEnter}
              onCardLeave={handleCardLeave}
            />
          ))}
        </div>

        <div
          className="rv-reviews__track rv-reviews__track--duplicate"
          aria-hidden="true"
        >
          {reviews.map((item) => (
            <GoogleReviewCard
              key={`${item.id}-dup`}
              item={item}
              onCardEnter={handleCardEnter}
              onCardLeave={handleCardLeave}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
