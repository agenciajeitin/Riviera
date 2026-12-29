"use client";

import React from "react";
import { KalmLogoSvg } from "./icons/KalmBrandIcons";

interface NavbarProps {
  onOpenBooking: () => void;
  onNavigateSection: (sectionId: string) => void;
  hidden?: boolean;
}

export function Navbar({ onOpenBooking, onNavigateSection, hidden = false }: NavbarProps) {
  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    onNavigateSection(targetId);
  };

  const handleBookingClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onOpenBooking();
  };

  const handleScrollTop = () => {
    onNavigateSection("top");
  };

  return (
    <>
      <div className={`navbar__wrapper desktop__content${hidden ? " nav--hidden" : ""}`}>
        <div className="navbar__left">
          <a
            href="#aboutUs"
            className="navbar__link"
            onClick={(e) => handleAnchor(e, "aboutUs")}
          >
            About Us
          </a>
          <a
            href="#ourServices"
            className="navbar__link"
            onClick={(e) => handleAnchor(e, "ourServices")}
          >
            Our Services
          </a>
        </div>

        <div
          className="navbar__logo w-embed"
          onClick={handleScrollTop}
          role="button"
          tabIndex={0}
          aria-label="Scroll to top"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") handleScrollTop();
          }}
          style={{ cursor: "pointer" }}
        >
          <KalmLogoSvg />
        </div>

        <div className="navbar__right">
          <div className="div-block-22">
            <a
              href="#resultAndBenefit"
              className="navbar__link"
              onClick={(e) => handleAnchor(e, "resultAndBenefit")}
            >
              Results &amp; Benefits
            </a>
            <a
              href="#Gallery"
              className="navbar__link"
              onClick={(e) => handleAnchor(e, "Gallery")}
            >
              Gallery
            </a>
          </div>
          <a
            href="#booking"
            className="navigation__button booking__trigger w-button"
            onClick={handleBookingClick}
          >
            Book an Appointment
          </a>
        </div>
      </div>

      <div className={`navbar__wrapper mobile__content${hidden ? " nav--hidden" : ""}`}>
        <div
          className="navbar__logo w-embed"
          onClick={handleScrollTop}
          role="button"
          tabIndex={0}
          aria-label="Scroll to top"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") handleScrollTop();
          }}
          style={{ cursor: "pointer" }}
        >
          <KalmLogoSvg />
        </div>
        <a
          href="#booking"
          className="navigation__button booking__trigger w-button"
          onClick={handleBookingClick}
        >
          Booking
        </a>
      </div>
    </>
  );
}
