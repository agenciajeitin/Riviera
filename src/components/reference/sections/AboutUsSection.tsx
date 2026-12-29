import React from "react";
import { SITE_ASSETS } from "@/data/reference/kalmData";

export function AboutUsSection() {
  return (
    <section id="aboutUs" className="about__us section nav--dark">
      <div className="desktop__content">
        <h2 className="about__us--heading">where beauty</h2>
        <div className="about__us--spread">
          <img
            src={SITE_ASSETS.aboutSpreadPhoto}
            loading="lazy"
            alt="Kalm Moments serene sleep salon atmosphere"
            className="image-3"
          />
          <h2 className="about__us--heading inside--spread">Meets</h2>
        </div>
        <div className="about__us--spread">
          <h2 className="about__us--heading inside--spread last--heading">Nature</h2>
          <div className="about__us--spread-text">
            <h3 className="heading-3">at kalm moments</h3>
            <p className="paragraph-2 special">
              We combine expert massage therapy with beauty-enhancing treatments to create a haven of
              relaxation. As Thailand’s premier salon, we’ll guide you to deeper rest and
              rejuvenation through calming therapies and tranquil spaces.
            </p>
          </div>
        </div>
      </div>

      <div className="mobile__content">
        <h2 className="about__us--heading">where beauty meets nature</h2>
        <div className="about__us--spread">
          <img
            src={SITE_ASSETS.aboutSpreadPhoto}
            loading="lazy"
            alt="Kalm Moments serene sleep salon atmosphere"
            className="image-3"
          />
          <div className="about__us--spread-text">
            <h3 className="heading-3">at kalm moments</h3>
            <p className="paragraph-2">
              We combine expert massage therapy with beauty-enhancing treatments to create a haven of
              relaxation. As Thailand’s premier sleep salon, we’ll guide you to deeper rest and
              rejuvenation through calming therapies and tranquil spaces.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
