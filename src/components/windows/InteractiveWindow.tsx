"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { startLenis, stopLenis } from "@/lib/scroll/lenis";

export interface InteractiveWindowProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  showCloseButton?: boolean;
  children: React.ReactNode;
}

export function InteractiveWindow({
  isOpen,
  onClose,
  title,
  showCloseButton = true,
  children,
}: InteractiveWindowProps) {
  const [mounted, setMounted] = useState(false);
  const [rendered, setRendered] = useState(isOpen);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Controla montagem + animação suave de entrada e saída
  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setVisible(true));
      });
      return () => window.cancelAnimationFrame(raf);
    }

    setVisible(false);
    const timer = window.setTimeout(() => {
      setRendered(false);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Trava o scroll da landing page (Lenis + body) enquanto a janela está aberta
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stopLenis();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      startLenis();
    };
  }, [isOpen, onClose]);

  if (!mounted || !rendered) return null;

  return createPortal(
    <div
      className={`rv-window-backdrop${visible ? " is-open" : ""}`}
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={`rv-window-shell${visible ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {showCloseButton && (
          <button
            type="button"
            className="rv-window__close"
            onClick={onClose}
            aria-label={`Close ${title}`}
            title="Close (Esc)"
          >
            <X size={17} aria-hidden="true" />
          </button>
        )}

        <div className="rv-window">
          <div className="rv-window__body" data-lenis-prevent>
            {children}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
