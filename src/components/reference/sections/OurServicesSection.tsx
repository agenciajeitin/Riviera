"use client";

import React from "react";
import { SERVICE_CARDS, ServiceProgramKey } from "@/data/reference/kalmData";

interface OurServicesSectionProps {
  onOpenProgram: (programKey: ServiceProgramKey) => void;
}

export function OurServicesSection({ onOpenProgram }: OurServicesSectionProps) {
  return (
    <section id="ourServices" className="our__services section nav--dark">
      <h2 className="our__service--heading">our services</h2>
      <p className="our__service--description paragraph-2">
        Discover the art of relaxation and let us craft your perfect moment of calm. At Kalm
        Moments, we offer 3 main services from head, body and the face. Designed to nurture your
        body, mind, and soul.
      </p>

      <div className="our__service--wrapper">
        {SERVICE_CARDS.map((card) => (
          <div key={card.id} className={card.cardClass}>
            <h3 className="heading-4">{card.title}</h3>
            <div className="separator" />
            <div className="w-layout-hflex new__program">
              <div className="our__service--program">
                <div
                  className={`our__service--text${
                    card.descriptionClass ? ` ${card.descriptionClass}` : ""
                  } w-richtext`}
                >
                  <p>{card.description}</p>
                </div>

                {card.tiers.map((tier) => (
                  <div key={tier.name} className="our__service--item-text">
                    <p className="paragraph-25">
                      <span className={`text-span-3${tier.halfName ? " half" : ""}`}>
                        {tier.name}
                      </span>
                      <br />
                      {tier.duration}
                    </p>
                    <div className={`div-block-64${tier.hideDash ? " hide" : ""}`} />
                    <p className={`paragraph-25 text-block ${tier.pricingClass}`}>{tier.price}</p>
                  </div>
                ))}
              </div>
            </div>

            <a
              id={card.id}
              href={`/${card.programKey === "head" ? "hair-spa" : card.programKey === "body" ? "body-massage" : "face-massage"}`}
              className="button-2 popup__trigger w-button"
              onClick={(e) => {
                e.preventDefault();
                onOpenProgram(card.programKey);
              }}
            >
              Learn More
            </a>

            <img
              src={card.illustration}
              loading="lazy"
              width={120.5}
              alt={card.title}
              className={card.illustrationClass}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
