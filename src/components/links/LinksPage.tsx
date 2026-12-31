import React from "react";
import { ArrowRight, Navigation } from "lucide-react";
import { RivieraLogoSvg } from "@/components/landing/ui/RivieraLogoSvg";
import type { SiteContent } from "@/data/landing/siteContent";
import { LinkIcon } from "./LinkIcon";
import "@/styles/links/links.css";

const BUTTON = "rv-services-stage__btn rv-links__btn";
const PRIMARY = `${BUTTON} rv-services-stage__btn--primary`;
const SECONDARY = `${BUTTON} rv-services-stage__btn--fresha`;

/** Site abre em outra aba. Telefone, e-mail e páginas da Riviera, na mesma */
const target = (url: string) =>
  url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};

export function LinksPage({ content }: { content: SiteContent["links"] }) {
  const { photo, name, bio, items, visitTitle, directions } = content;
  const address = content.address.filter(Boolean);
  const place = encodeURIComponent(["Riviera Beauty", ...address].join(", "));

  return (
    <main className="rv-links">
      <header className="rv-links__wall">
        <RivieraLogoSvg className="rv-links__logo" />
        <div className="rv-links__mirror">
          <span className="rv-links__light" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.src} alt={name} fetchPriority="high" />
        </div>
        <h1>{name}</h1>
        <p>{bio}</p>
      </header>

      <div className="rv-links__sheet">
        <ul className="rv-links__list">
          {items.map(({ label, url }, index) => (
            <li key={index}>
              <a href={url} className={index === 0 ? PRIMARY : SECONDARY} {...target(url)}>
                <LinkIcon url={url} />
                <span className="rv-links__label">{label}</span>
                {index === 0 ? <ArrowRight size={18} aria-hidden="true" /> : null}
              </a>
            </li>
          ))}
        </ul>

        <section className="rv-links__visit" aria-labelledby="visit">
          <h2 id="visit">{visitTitle}</h2>
          <iframe
            className="rv-links__map"
            src={`https://www.google.com/maps?q=${place}&z=16&hl=en&output=embed`}
            title={`Map of Riviera Beauty at ${address.join(", ")}`}
            loading="lazy"
          />
          <div className="rv-links__place">
            <address>
              {address.map((line, index) => (
                <span key={index}>{line}</span>
              ))}
            </address>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${place}`}
              className={SECONDARY}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Navigation size={16} aria-hidden="true" />
              {directions}
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
