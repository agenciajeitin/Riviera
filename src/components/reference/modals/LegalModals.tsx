"use client";

import React from "react";
import {
  PRIVACY_POLICY_SECTIONS,
  TERMS_CONDITIONS_SECTIONS,
} from "@/data/reference/kalmData";
import { ModalCloseSvg } from "../icons/KalmBrandIcons";

export function PrivacyPolicyContent() {
  return (
    <div className="div-block-53">
      <div className="div-block-52">
        <h2 className="heading-popup">PRIVACY POLICY</h2>
        <h2 className="privacy__policy--effective">Effective Date: 18 December 2024</h2>
        <div className="privacy__policy--line" />
        {PRIVACY_POLICY_SECTIONS.map((sec) => (
          <div key={sec.numberTitle}>
            <h1 className="heading-13">{sec.numberTitle}</h1>
            {sec.intro && (
              <p className="paragraph-19 privacy__policy--sub-heading">
                {sec.intro.split("\n").map((line, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <br />}
                    {line}
                  </React.Fragment>
                ))}
              </p>
            )}
            {sec.bullets && (
              <ul role="list" className="list-3">
                {sec.bullets.map((bullet, idx) => (
                  <li key={idx} className="paragraph-19">
                    {bullet}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function TermsConditionsContent({
  onSwitchToPrivacy,
}: {
  onSwitchToPrivacy?: () => void;
}) {
  return (
    <div className="div-block-53">
      <div className="div-block-52">
        <h2 className="heading-popup">Terms &amp; Conditions</h2>
        <h2 className="privacy__policy--effective">Effective Date: 18 December 2024</h2>
        <div className="privacy__policy--line" />
        {TERMS_CONDITIONS_SECTIONS.map((sec) => (
          <div key={sec.numberTitle}>
            <h1 className="heading-13">{sec.numberTitle}</h1>
            {sec.hasPrivacyTrigger ? (
              <p className="paragraph-19 privacy__policy--sub-heading">
                Your use of our website and services is governed by our{" "}
                <span
                  className="privacy__policy--trigger in-popup"
                  role="button"
                  tabIndex={0}
                  onClick={onSwitchToPrivacy}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") onSwitchToPrivacy?.();
                  }}
                >
                  Privacy Policy
                </span>
                , which outlines how we collect, use, and protect your personal information. By
                using our website and services, you consent to the practices described in the
                Privacy Policy.
              </p>
            ) : (
              sec.intro && (
                <p className="paragraph-19 privacy__policy--sub-heading">{sec.intro}</p>
              )
            )}
            {sec.bullets && (
              <ul role="list" className="list-3">
                {sec.bullets.map((bullet, idx) => (
                  <li key={idx} className="paragraph-19">
                    {bullet}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PrivacyPolicyModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <div
      className={`privacy__policy--popup popup${isOpen ? " is-open" : ""}`}
      role="dialog"
      aria-modal={isOpen}
      aria-hidden={!isOpen}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="privacy__policy--popup-content" data-lenis-prevent="">
        <div
          className="close__btn global__close__btn--privacy global__close__btn"
          role="button"
          tabIndex={0}
          aria-label="Close Privacy Policy"
          onClick={onClose}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") onClose();
          }}
        >
          <div className="w-embed">
            <ModalCloseSvg />
          </div>
        </div>
        <PrivacyPolicyContent />
      </div>
    </div>
  );
}

export function TermsConditionsModal({
  isOpen,
  onClose,
  onSwitchToPrivacy,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToPrivacy: () => void;
}) {
  return (
    <div
      className={`terms__conditions--popup popup${isOpen ? " is-open" : ""}`}
      role="dialog"
      aria-modal={isOpen}
      aria-hidden={!isOpen}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="privacy__policy--popup-content" data-lenis-prevent="">
        <div
          className="close__btn global__close__btn--privacy global__close__btn"
          role="button"
          tabIndex={0}
          aria-label="Close Terms and Conditions"
          onClick={onClose}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") onClose();
          }}
        >
          <div className="w-embed">
            <ModalCloseSvg />
          </div>
        </div>
        <TermsConditionsContent onSwitchToPrivacy={onSwitchToPrivacy} />
      </div>
    </div>
  );
}
