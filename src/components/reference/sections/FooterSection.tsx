"use client";

import React from "react";
import { CONTACT_INFO, SITE_ASSETS } from "@/data/reference/kalmData";

interface FooterSectionProps {
  onOpenBooking: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

export function FooterSection({
  onOpenBooking,
  onOpenPrivacy,
  onOpenTerms,
}: FooterSectionProps) {
  return (
    <section className="footer__section nav--light section">
      <div className="footer__content--top">
        <div className="footer__heading--wrapper mobile__content quickfix w-embed">
          <h2 className="footer__heading">
            <span> KALM </span>
            <br />
            <span>
              M<span className="footer__moment--special-logo">O</span>MENTS{" "}
            </span>
          </h2>
        </div>

        <h2 className="footer__heading desktop__content">
          kalm{" "}
          <span>m</span>
          <span className="footer__moment--special-logo">o</span>
          <span>ments</span>
        </h2>

        <div className="footer__section--line" />
      </div>

      <div className="footer__content">
        <div className="footer__content--left">
          <div className="footer__sub-heading">
            <h3 className="heading-5">connect with us</h3>
            <div className="footer__social--media desktop__content">
              <a
                href={CONTACT_INFO.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social--media-link w-inline-block"
                aria-label="Kalm Moments TikTok"
              >
                <img
                  src={SITE_ASSETS.socialTiktokSvg}
                  loading="lazy"
                  alt=""
                  className="footer__social--media-image"
                />
              </a>
              <a
                href={CONTACT_INFO.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social--media-link w-inline-block"
                aria-label="Kalm Moments Facebook"
              >
                <img
                  src={SITE_ASSETS.socialFacebookSvg}
                  loading="lazy"
                  alt=""
                  className="footer__social--media-image"
                />
              </a>
              <a
                href={CONTACT_INFO.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social--media-link w-inline-block"
                aria-label="Kalm Moments Instagram"
              >
                <img
                  src={SITE_ASSETS.socialInstagramSvg}
                  loading="lazy"
                  alt=""
                  className="footer__social--media-image"
                />
              </a>
            </div>
          </div>

          <div className="footer__info">
            <div className="footer__info--item">
              <img src={SITE_ASSETS.iconClockSvg} loading="lazy" alt="" className="image-15" />
              <p className="paragraph-3">{CONTACT_INFO.hours}</p>
            </div>
            <div className="footer__info--item">
              <img src={SITE_ASSETS.iconMailSvg} loading="lazy" alt="" className="image-16" />
              <p className="paragraph-3">{CONTACT_INFO.email}</p>
            </div>
            <div className="footer__info--item">
              <img src={SITE_ASSETS.iconLocationSvg} loading="lazy" alt="" className="image-17" />
              <p className="paragraph-3">{CONTACT_INFO.address}</p>
            </div>
            <div className="footer__info--item">
              <img src={SITE_ASSETS.iconPhoneSvg} loading="lazy" alt="" className="image-18" />
              <a href={CONTACT_INFO.phoneHref} className="paragraph-3">
                {CONTACT_INFO.phoneDisplay}
              </a>
            </div>

            <div className="footer__social--media mobile__content">
              <a
                href={CONTACT_INFO.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social--media-link w-inline-block"
                aria-label="Kalm Moments TikTok"
              >
                <img
                  src={SITE_ASSETS.socialTiktokSvg}
                  loading="lazy"
                  alt=""
                  className="footer__social--media-image"
                />
              </a>
              <a
                href={CONTACT_INFO.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social--media-link w-inline-block"
                aria-label="Kalm Moments Facebook"
              >
                <img
                  src={SITE_ASSETS.socialFacebookSvg}
                  loading="lazy"
                  alt=""
                  className="footer__social--media-image"
                />
              </a>
              <a
                href={CONTACT_INFO.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social--media-link w-inline-block"
                aria-label="Kalm Moments Instagram"
              >
                <img
                  src={SITE_ASSETS.socialInstagramSvg}
                  loading="lazy"
                  alt=""
                  className="footer__social--media-image"
                />
              </a>
            </div>
          </div>

          <div className="footer__copyright desktop__content">
            <p className="paragraph-20 unique-case">{"\u00A0"}| </p>
            <div className="w-layout-hflex flex-block-7">
              <a
                href="/privacy-policy"
                className="paragraph-20 privacy__policy--trigger"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenPrivacy();
                }}
              >
                {" "}
                Privacy Policy{" "}
              </a>
              <p className="paragraph-20">{"\u00A0"}| </p>
              <a
                href="/terms-and-conditions"
                className="paragraph-20 terms__conditions--trigger"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenTerms();
                }}
              >
                Terms and Condition
              </a>
            </div>
            <p className="paragraph-20">© 2026 Kalm Moment. All Rights Reserved.</p>
          </div>
        </div>

        <div className="footer__content--midle">
          <div className="footer__content--right-layer" />
          <div className="footer__content--midle-content">
            <div className="code-embed-3 w-embed w-iframe">
              <iframe
                src={CONTACT_INFO.googleMapsEmbed}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Kalm Moments Sleep Salon & Massage Map"
              />
            </div>
          </div>
        </div>

        <div className="footer__content--right">
          <div className="footer__content--right-layer" />
          <div className="footer__content--right-content">
            <h3 className="heading-6">book an appoinment</h3>
            <p className="paragraph-5">
              Your well-being starts here. Take the first step toward serenity with Kalm Moments.
              Unwind, refresh, and let us create the perfect moment just for you.
            </p>
            <a
              href="/booking"
              className="button booking__trigger w-button"
              onClick={(e) => {
                e.preventDefault();
                onOpenBooking();
              }}
            >
              <span>Book an Appointment</span> <span className="arrow">a</span>
            </a>
          </div>
        </div>

        <div className="footer__copyright mobile__content">
          <p className="paragraph-4">© 2024 Kalm Moment. All Rights Reserved. </p>
        </div>
      </div>
    </section>
  );
}
