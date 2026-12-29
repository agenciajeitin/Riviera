"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  SERVICE_PROGRAMS,
  SITE_ASSETS,
  ServiceProgramDetail,
  ServiceProgramKey,
} from "@/data/reference/kalmData";
import { ModalCloseSvg } from "../icons/KalmBrandIcons";

interface ServiceProgramContentProps {
  program: ServiceProgramDetail;
  isActive: boolean;
  standalone?: boolean;
  onClose?: () => void;
  onBookNow: (defaultTreatment?: string) => void;
}

export function ServiceProgramContent({
  program,
  isActive,
  standalone = false,
  onClose,
  onBookNow,
}: ServiceProgramContentProps) {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const secondLastRef = useRef<HTMLDivElement | null>(null);
  const lastRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isActive || standalone) {
      setExpandedIdx(0);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    }
  }, [isActive, standalone, program.key]);

  useEffect(() => {
    if (standalone) return;
    const wrapper = scrollContainerRef.current;
    const secondLast = secondLastRef.current;
    const last = lastRef.current;
    if (!wrapper || !secondLast || !last) return;

    const checkScrollPosition = () => {
      const rectSecondLast = secondLast.getBoundingClientRect();
      const wrapperRect = wrapper.getBoundingClientRect();
      const isSecondLastFullyHidden = rectSecondLast.bottom <= wrapperRect.top + 4;
      last.style.pointerEvents = isSecondLastFullyHidden ? "auto" : "none";
    };

    wrapper.addEventListener("scroll", checkScrollPosition, { passive: true });
    checkScrollPosition();

    return () => {
      wrapper.removeEventListener("scroll", checkScrollPosition);
    };
  }, [isActive, standalone]);

  const togglePackage = (idx: number) => {
    setExpandedIdx((prev) => (prev === idx ? null : idx));
  };

  const defaultTreatment =
    program.key === "head"
      ? "Kalm Mind"
      : program.key === "body"
        ? "Office Syndrome Mini"
        : "Face Exercise Glowing Skin";

  return (
    <div
      ref={scrollContainerRef}
      id={program.targetId}
      data-lenis-prevent=""
      className={`our__service--popup-content ${program.wrapperClass}${
        isActive || standalone ? " is-open" : ""
      }`}
      style={
        standalone
          ? {
              display: "flex",
              opacity: 1,
              height: "auto",
              minHeight: "auto",
              overflow: "visible",
              position: "relative",
              backgroundColor: "#fff7f0",
            }
          : undefined
      }
    >
      {/* Panel 1: Hero image + Packages Accordion */}
      <div
        className="popup__content"
        style={standalone ? { position: "relative", height: "auto", minHeight: "82vh" } : undefined}
      >
        <div className="div-block-63">
          <img
            src={program.heroImage}
            loading="lazy"
            width={327.5}
            alt={program.heading}
            className={program.heroImageClass || "image-9"}
          />
        </div>

        <div className="div-block-11">
          <h2 className="heading__popup heading__main">{program.heading}</h2>
          <div className="div-block-14">
            <div className="faq-container">
              {program.packages.map((pkg, idx) => {
                const isLast = idx === program.packages.length - 1;
                const isExpanded = expandedIdx === idx;
                return (
                  <div
                    key={pkg.title}
                    className={`faq-p${isLast ? " last-item" : ""}${
                      isExpanded ? " is-expanded" : ""
                    } w-dropdown`}
                  >
                    <div
                      className={`faq${idx > 0 ? " _w--open" : ""} w-dropdown-toggle`}
                      role="button"
                      tabIndex={0}
                      aria-expanded={isExpanded}
                      onClick={() => togglePackage(idx)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          togglePackage(idx);
                        }
                      }}
                    >
                      <div className="w-layout-hflex faq--toggle-wrapper">
                        <div className="toggle-text">{pkg.title}</div>
                        <img
                          src={SITE_ASSETS.accordionChevronSvg}
                          loading="lazy"
                          alt=""
                          className="toggle-icon"
                        />
                      </div>
                      <div className="our__service--program-heading">
                        {pkg.pills.map((pill) => (
                          <div
                            key={pill.label}
                            className={`text-block ${pill.pricingClass} is-popup${
                              pill.smaller ? " smaller" : ""
                            }`}
                          >
                            {pill.label}
                          </div>
                        ))}
                      </div>
                    </div>

                    <nav className="faq-body w-dropdown-list">
                      <div className="faq-body-cont">
                        {pkg.columns.length > 1 ? (
                          <div className="div-block-65">
                            {pkg.columns.map((col, cIdx) => (
                              <div
                                key={cIdx}
                                className={`rich-text-block-2${
                                  pkg.isComboLayout ? " fec" : ""
                                } w-richtext`}
                              >
                                {(col.headingBold || col.heading || col.subheading) && (
                                  <p>
                                    {col.headingBold && <strong>{col.headingBold}</strong>}
                                    {col.heading}
                                    {col.headingBold && col.subheading && <br />}
                                    {col.subheading === "\u200D" ? (
                                      <>
                                        {"\u200D"}
                                        <br />
                                        {"\u200D"}
                                      </>
                                    ) : (
                                      col.subheading
                                    )}
                                  </p>
                                )}
                                <ul role="list" className="list-5">
                                  {col.items.map((step, sIdx) => (
                                    <li key={sIdx}>{step}</li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="rich-text-block-2 w-richtext">
                            {pkg.subtitle && <p>{pkg.subtitle}</p>}
                            <ul role="list" className="list-5">
                              {pkg.columns[0].items.map((step, sIdx) => (
                                <li key={sIdx}>{step}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </nav>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Panels 2-4: Sticky Horizontal Benefit Cards */}
      {program.benefits.map((benefit, bIdx) => {
        const isThirdBenefit = bIdx === program.benefits.length - 1;
        return (
          <div
            key={benefit.heading}
            ref={isThirdBenefit ? secondLastRef : undefined}
            className={`popup__content horizontal__content${
              benefit.slideClass ? ` ${benefit.slideClass}` : ""
            }`}
            style={
              standalone ? { position: "relative", height: "auto", minHeight: "60vh" } : undefined
            }
          >
            <div className="div-block-11-copy">
              <h2
                className={`heading__popup${
                  benefit.headingClass ? ` ${benefit.headingClass}` : ""
                }`}
              >
                {benefit.heading}
              </h2>
              <div>
                <p className="result_benefit_desc">{benefit.description}</p>
              </div>
            </div>
            <img
              src={benefit.image}
              loading="lazy"
              width={327.5}
              alt={benefit.heading}
              className="benefit__image"
            />
          </div>
        );
      })}

      {/* Panel 5: Personalized Experience + CTA */}
      <div
        ref={lastRef}
        className="popup__content content__3"
        style={
          standalone
            ? { position: "relative", height: "auto", pointerEvents: "auto" }
            : undefined
        }
      >
        <div className="div-block-11-copy-copy">
          <div className={program.key === "head" ? "div-block-57" : undefined}>
            <h2 className="heading__popup last__heading personalized">personalized experience</h2>
            <div className="w-layout-hflex flex-block">
              {program.experiences.map((exp) => (
                <div key={exp.title} className={exp.wrapperClass}>
                  <img
                    src={exp.image}
                    loading="lazy"
                    alt={exp.title}
                    className="image-11"
                  />
                  <div className="div-block-12">
                    <h2 className="sub-heading__popup experience__heading">{exp.title}</h2>
                    <p className="paragraph-8">{exp.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={program.ctaWrapperClass}>
            <div className="separator full-separator special--case" />
            <div className="div-block-13">
              <div className="w-layout-hflex flex-block-2">
                <h2 className="sub-heading__popup experience__heading ready__for__experience">
                  ready for an experience?
                </h2>
                <p className="paragraph-8-copy-copy desktop__content">
                  Never miss your wellness moment, book an appointment with us!
                </p>
                <p className="paragraph-8-copy-copy mobile__content">
                  Never miss your wellness moment, treat yourself by booking an appointment with us
                  today!
                </p>
              </div>
              <a
                href="/booking"
                className="button-2 booking__trigger w-button"
                onClick={(e) => {
                  e.preventDefault();
                  onBookNow(defaultTreatment);
                }}
              >
                Book an Appointment
              </a>
            </div>
          </div>
        </div>
      </div>

      {!standalone && onClose && (
        <div
          className="close__btn"
          role="button"
          tabIndex={0}
          aria-label={`Close ${program.heading} details`}
          onClick={onClose}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") onClose();
          }}
        >
          <div className="w-embed">
            <ModalCloseSvg />
          </div>
        </div>
      )}
    </div>
  );
}

interface ServiceProgramModalProps {
  activeProgram: ServiceProgramKey | null;
  onClose: () => void;
  onBookFromProgram: (defaultTreatment?: string) => void;
}

export function ServiceProgramModal({
  activeProgram,
  onClose,
  onBookFromProgram,
}: ServiceProgramModalProps) {
  const isOpen = activeProgram !== null;

  return (
    <div
      className={`our__service--popup-wrapper popup${isOpen ? " is-open" : ""}`}
      role="dialog"
      aria-modal={isOpen}
      aria-hidden={!isOpen}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="our__service--popup-content-wrapper">
        {(["head", "body", "face"] as ServiceProgramKey[]).map((key) => (
          <ServiceProgramContent
            key={key}
            program={SERVICE_PROGRAMS[key]}
            isActive={activeProgram === key}
            onClose={onClose}
            onBookNow={onBookFromProgram}
          />
        ))}

        <div
          className="close__btn global__close__btn"
          role="button"
          tabIndex={0}
          aria-label="Close service details"
          onClick={onClose}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") onClose();
          }}
        >
          <div className="w-embed">
            <ModalCloseSvg />
          </div>
        </div>
      </div>
    </div>
  );
}
