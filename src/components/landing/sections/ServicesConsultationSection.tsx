"use client";

import React, { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { ServiceConsultationWindow } from "@/components/windows/ServiceConsultationWindow";

export function ServicesConsultationSection() {
  const [consultationOpen, setConsultationOpen] = useState(false);

  return (
    <>
      <section id="services" className="rv-services section nav--light">
        <div className="rv-services__inner rv-services__inner--intro">
          <div className="rv-services-intro">
            <div className="rv-services-intro__heading-col">
              <span className="rv-services-intro__eyebrow">
                <Sparkles size={12} aria-hidden="true" />
                <span>Personalised Hair Care</span>
              </span>

              <h2 className="rv-services-intro__title">
                Wash, dry naturally and walk out the door.
              </h2>
            </div>

            <div className="rv-services-intro__content-col">
              <p className="rv-services-intro__lead">
                No two heads of hair share the same texture, history, or rhythm — so no two
                treatments should be the same either.
              </p>

              <p className="rv-services-intro__copy">
                Whether your strands need organic 100% straightening, frizz and humidity control,
                or deep marine-protein repair, every formula at Riviera Beauty is chosen around
                your hair type, length, and daily routine.
              </p>

              <div className="rv-services-intro__actions">
                <button
                  type="button"
                  className="rv-services-intro__cta"
                  onClick={() => setConsultationOpen(true)}
                >
                  <span>Choose Your Service</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>

                <span className="rv-services-intro__hint">
                  4-step interactive guide · 31 tailored treatments
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ServiceConsultationWindow
        isOpen={consultationOpen}
        onClose={() => setConsultationOpen(false)}
      />
    </>
  );
}
