"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ServiceProgramKey } from "@/data/reference/kalmData";
import {
  destroyLenis,
  initLenis,
  scrollToSection,
  startLenis,
  stopLenis,
} from "@/lib/scroll/lenis";
import { initKalmAnimations, KalmAnimationControls } from "@/lib/reference/kalmAnimations";
import { Preloader } from "./Preloader";
import { Navbar } from "./Navbar";
import { HeroSection } from "./sections/HeroSection";
import { AboutUsSection } from "./sections/AboutUsSection";
import { OurStorySection } from "./sections/OurStorySection";
import { QuotesSection } from "./sections/QuotesSection";
import { OurServicesSection } from "./sections/OurServicesSection";
import { ResultsBenefitsSection } from "./sections/ResultsBenefitsSection";
import { TestimonialsSection } from "./sections/TestimonialsSection";
import { GallerySection } from "./sections/GallerySection";
import { FooterSection } from "./sections/FooterSection";
import { ServiceProgramModal } from "./modals/ServiceProgramModal";
import { BookingModal } from "./modals/BookingModal";
import { PrivacyPolicyModal, TermsConditionsModal } from "./modals/LegalModals";
import { LinePopupModal } from "./modals/LinePopupModal";

export function KalmHomeClient() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const animControlsRef = useRef<KalmAnimationControls | null>(null);
  const preloaderDoneRef = useRef(false);

  const [activeProgram, setActiveProgram] = useState<ServiceProgramKey | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingTreatment, setBookingTreatment] = useState<string>("");
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [lineOpen, setLineOpen] = useState(false);
  const [isPreloaderDone, setIsPreloaderDone] = useState(false);

  const anyModalOpen =
    activeProgram !== null || bookingOpen || privacyOpen || termsOpen || lineOpen;

  useEffect(() => {
    initLenis();
    if (!rootRef.current) return;

    const controls = initKalmAnimations(rootRef.current);
    animControlsRef.current = controls;

    if (preloaderDoneRef.current) {
      controls.playHeroEntrance();
    }

    return () => {
      controls.cleanup();
      animControlsRef.current = null;
      destroyLenis();
    };
  }, []);

  useEffect(() => {
    if (anyModalOpen) {
      document.body.classList.add("popup__open");
      stopLenis();
    } else {
      document.body.classList.remove("popup__open");
      startLenis();
    }
  }, [anyModalOpen]);

  const closeAllModals = useCallback(() => {
    setActiveProgram(null);
    setBookingOpen(false);
    setPrivacyOpen(false);
    setTermsOpen(false);
    setLineOpen(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeAllModals();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeAllModals]);

  const handlePreloaderComplete = useCallback(() => {
    preloaderDoneRef.current = true;
    setIsPreloaderDone(true);
    animControlsRef.current?.playHeroEntrance();
  }, []);

  const handleOpenBooking = useCallback((treatment = "") => {
    setActiveProgram(null);
    setPrivacyOpen(false);
    setTermsOpen(false);
    setLineOpen(false);
    if (treatment) setBookingTreatment(treatment);
    setBookingOpen(true);
  }, []);

  const handleOpenProgram = useCallback((key: ServiceProgramKey) => {
    setBookingOpen(false);
    setPrivacyOpen(false);
    setTermsOpen(false);
    setLineOpen(false);
    setActiveProgram(key);
  }, []);

  return (
    <div ref={rootRef} className="body">
      <Preloader onComplete={handlePreloaderComplete} />

      <div
        style={{
          opacity: isPreloaderDone ? 1 : 0,
          pointerEvents: isPreloaderDone ? "auto" : "none",
          transition: "opacity 0.4s ease",
        }}
      >
        <Navbar
          onOpenBooking={() => handleOpenBooking()}
          onNavigateSection={scrollToSection}
        />
      </div>

      <main>
        <HeroSection />
        <AboutUsSection />
        <OurStorySection />
        <QuotesSection />
        <OurServicesSection onOpenProgram={handleOpenProgram} />
        <ResultsBenefitsSection />
        <TestimonialsSection />
        <GallerySection />
      </main>

      <FooterSection
        onOpenBooking={() => handleOpenBooking()}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        onOpenTerms={() => setTermsOpen(true)}
      />

      {/* Interactive Modals */}
      <ServiceProgramModal
        activeProgram={activeProgram}
        onClose={() => setActiveProgram(null)}
        onBookFromProgram={(treatment) => handleOpenBooking(treatment)}
      />

      <BookingModal
        isOpen={bookingOpen}
        defaultTreatment={bookingTreatment}
        onClose={() => setBookingOpen(false)}
      />

      <PrivacyPolicyModal
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
      />

      <TermsConditionsModal
        isOpen={termsOpen}
        onClose={() => setTermsOpen(false)}
        onSwitchToPrivacy={() => {
          setTermsOpen(false);
          setPrivacyOpen(true);
        }}
      />

      <LinePopupModal
        isOpen={lineOpen}
        onClose={() => setLineOpen(false)}
      />
    </div>
  );
}
