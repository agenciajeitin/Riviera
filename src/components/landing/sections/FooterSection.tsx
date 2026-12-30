"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUp, ArrowUpRight, Facebook, Instagram } from "lucide-react";
import {
  FOOTER_BANNER,
  HOURS_LABELS,
  OPENING_HOURS,
  SALON,
  SALON_TIMEZONE,
} from "@/data/landing/rivieraFooter";
import { scrollToSection } from "@/lib/scroll/lenis";
import { RivieraLogoSvg } from "../ui/RivieraLogoSvg";
import "@/styles/landing/footer.css";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatTime(minutes: number): string {
  const hour = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const label = rest ? `${hour % 12 || 12}:${String(rest).padStart(2, "0")}` : `${hour % 12 || 12}`;
  return `${label} ${hour < 12 ? "am" : "pm"}`;
}

interface SalonStatus {
  open: boolean;
  label: string;
  day: number;
}

/* Situação do salão agora, sempre no horário de Sydney */
function getSalonStatus(now: Date): SalonStatus {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SALON_TIMEZONE,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const day = WEEKDAYS.indexOf(read("weekday"));
  const minutes = Number(read("hour")) * 60 + Number(read("minute"));

  const today = OPENING_HOURS[day];
  if (today && minutes >= today.open && minutes < today.close) {
    return { day, open: true, label: `Open until ${formatTime(today.close)}` };
  }
  if (today && minutes < today.open) {
    return { day, open: false, label: `Opens today, ${formatTime(today.open)}` };
  }
  for (let ahead = 1; ahead <= 7; ahead++) {
    const next = OPENING_HOURS[(day + ahead) % 7];
    if (next) {
      const weekday = WEEKDAYS[(day + ahead) % 7];
      return { day, open: false, label: `Opens ${weekday}, ${formatTime(next.open)}` };
    }
  }
  return { day, open: false, label: "Book online anytime" };
}

export function FooterSection() {
  const footerRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLParagraphElement | null>(null);
  const [writing, setWriting] = useState(false);
  // Calculado só no navegador: o horário do build não serve
  const [status, setStatus] = useState<SalonStatus | null>(null);

  useEffect(() => {
    const refresh = () => setStatus(getSalonStatus(new Date()));
    refresh();
    const timer = window.setInterval(refresh, 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const footer = footerRef.current;
    const title = titleRef.current;
    if (!footer || !title) return;

    // Banner e colunas entram em blur, cada bloco quando aparece na tela
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-shown");
          reveal.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    footer.querySelectorAll(".rv-footer__reveal").forEach((block) => reveal.observe(block));

    // A assinatura é escrita quando o título aparece e de novo a cada volta ao rodapé
    const write = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.9) setWriting(true);
        else if (!entry.isIntersecting) setWriting(false);
      },
      { threshold: [0, 0.9] },
    );
    write.observe(title);

    return () => {
      reveal.disconnect();
      write.disconnect();
    };
  }, []);

  return (
    <footer ref={footerRef} className="rv-footer">
      {/* ─── Banner: fica fixo na tela enquanto o rodapé sobe por cima dele ─── */}
      <div className="rv-footer__banner section nav--light">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="rv-footer__banner-img"
          src={FOOTER_BANNER.image}
          alt=""
          style={
            {
              "--rv-banner-pos": FOOTER_BANNER.imagePosition,
              "--rv-banner-pos-mobile": FOOTER_BANNER.imagePositionMobile,
            } as React.CSSProperties
          }
          loading="lazy"
          decoding="async"
        />
        <div className="rv-footer__banner-copy rv-footer__reveal">
          <h2 className="rv-footer__headline">{FOOTER_BANNER.title}</h2>
          <a
            className="rv-footer__pill"
            href={FOOTER_BANNER.ctaHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {FOOTER_BANNER.ctaLabel}
            <span className="rv-footer__pill-icon">
              <ArrowRight size={16} aria-hidden="true" />
            </span>
          </a>
        </div>
      </div>

      {/* Degradê do creme: rola com a página e descobre a foto fixa */}
      <div className="rv-footer__fade section nav--dark" aria-hidden="true" />

      <div id="contact" className="rv-footer__body section nav--light">
        {/* ─── Assinatura + situação do salão ─── */}
        <div className="rv-footer__lead">
          <p ref={titleRef} className={`rv-footer__title${writing ? " is-writing" : ""}`}>
            See you at{" "}
            <span className="rv-footer__signature">
              <RivieraLogoSvg />
            </span>
          </p>
          <div className="rv-footer__visit">
            <p className="rv-footer__visit-label">Plan your visit</p>
            <div className="rv-footer__visit-row">
              <span className="rv-footer__status">
                {status && (
                  <>
                    <span
                      className={`rv-footer__dot${status.open ? " is-open" : ""}`}
                      aria-hidden="true"
                    />
                    {status.label}
                  </>
                )}
              </span>
              <a
                className="rv-footer__round"
                href={SALON.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Get directions to Riviera Beauty"
                title="Get directions"
              >
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* ─── Colunas ─── */}
        <div className="rv-footer__cols rv-footer__reveal">
          <div className="rv-footer__col">
            <h3>Follow us</h3>
            <ul className="rv-footer__social">
              <li>
                <a
                  className="rv-footer__social-pill"
                  href={SALON.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram: ${SALON.instagramHandle}`}
                >
                  <Instagram size={17} aria-hidden="true" />
                  Instagram
                </a>
              </li>
              <li>
                <a
                  className="rv-footer__social-pill"
                  href={SALON.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Facebook: ${SALON.facebookHandle}`}
                >
                  <Facebook size={17} fill="currentColor" strokeWidth={0.75} aria-hidden="true" />
                  Facebook
                </a>
              </li>
            </ul>
          </div>

          <div className="rv-footer__col">
            <h3>Address</h3>
            <address className="rv-footer__address">
              <a href={SALON.mapsUrl} target="_blank" rel="noopener noreferrer">
                {SALON.addressLines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </a>
              <a href={SALON.phoneHref}>{SALON.phoneLabel}</a>
            </address>
          </div>

          <div className="rv-footer__col">
            <h3>Opening hours</h3>
            <dl className="rv-footer__hours">
              {HOURS_LABELS.map((item) => (
                <div
                  key={item.label}
                  className={status && item.days.includes(status.day) ? "is-today" : undefined}
                >
                  <dt>{item.label}</dt>
                  <dd>{item.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="rv-footer__legal">
          <span>© {new Date().getFullYear()} Riviera Beauty. All rights reserved.</span>
          <a
            href="#home"
            onClick={(event) => {
              event.preventDefault();
              scrollToSection("top");
            }}
          >
            Back to top
            <span className="rv-footer__round rv-footer__round--small">
              <ArrowUp size={15} aria-hidden="true" />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
