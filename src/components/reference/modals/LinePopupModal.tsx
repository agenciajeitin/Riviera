"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { CONTACT_INFO, SITE_ASSETS } from "@/data/reference/kalmData";
import { ModalCloseSvg } from "../icons/KalmBrandIcons";

interface LinePopupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LinePopupModal({ isOpen, onClose }: LinePopupModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.lineId);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      id="line-popup"
      className={`line--popup popup${isOpen ? " is-open show" : ""}`}
      role="dialog"
      aria-modal={isOpen}
      aria-hidden={!isOpen}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="line--popup-content" data-lenis-prevent="">
        <div
          id="close-line"
          className="close__btn global__close__btn--privacy global__close__btn"
          role="button"
          tabIndex={0}
          aria-label="Close LINE popup"
          onClick={onClose}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") onClose();
          }}
        >
          <div className="w-embed">
            <ModalCloseSvg />
          </div>
        </div>

        <div className="div-block-53">
          <div className="line--popup__wrapper">
            <div className="line--popup__qr">
              <img
                src={SITE_ASSETS.lineQrImage}
                loading="lazy"
                width={102}
                alt="Kalm Moments LINE QR Code"
                className="image-26"
              />
            </div>

            <div className="line--popup--content">
              <div>
                <h2 className="heading-popup line--heading">
                  Send us a message
                  <br />
                  through Line!
                </h2>
                <div className="line--line" />
              </div>

              <div>
                <p className="paragraph-19 privacy__policy--sub-heading">
                  Do you have questions about our spa, massage, or hair services at KALM Moments?
                  We&apos;re here to help! Feel free to reach out to us or let us know how we can
                  assist you today. You can contact us through the Line platform for quick support.
                </p>
                <h1 className="heading-13 line">
                  Copy LINE ID or Scan the QR Code to follow :
                </h1>
                <div className="copy-link-wrapper">
                  <a
                    href="#copy-line-id"
                    className="copy-link-container w-inline-block"
                    onClick={handleCopy}
                  >
                    <div className="elfsight-copy-text">
                      {copied ? "Copied!" : `Line ID : ${CONTACT_INFO.lineId}`}
                    </div>
                    {copied ? (
                      <Check className="copy-icon text-[#405e38]" size={18} />
                    ) : (
                      <img
                        loading="lazy"
                        src={SITE_ASSETS.copyIconSvg}
                        alt="Copy LINE ID"
                        className="copy-icon"
                      />
                    )}
                  </a>
                  <div className="text-for-copy">{CONTACT_INFO.lineId}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
