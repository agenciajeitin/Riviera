"use client";

import React, { useEffect, useState } from "react";

interface PreloaderProps {
  onComplete?: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [percent, setPercent] = useState(0);
  const [barWidth, setBarWidth] = useState("1vw");
  const [barHidden, setBarHidden] = useState(false);
  const [hiding, setHiding] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    document.body.classList.add("no-scroll");
    let current = 0;
    let finished = false;
    const isMobile = () => window.innerWidth <= 768;

    const tick = window.setInterval(() => {
      if (finished) return;
      if (current < 98) {
        current = Math.min(98, current + (current < 60 ? 6 : current < 88 ? 4 : 2));
        setPercent(current);
        const maxW = isMobile() ? 480 : 240;
        setBarWidth(`${(current / 100) * maxW}vw`);
      }
    }, 55);

    const finishPreloader = () => {
      if (finished) return;
      finished = true;
      window.clearInterval(tick);
      setPercent(100);
      setBarWidth(`${isMobile() ? 480 : 240}vw`);
      document.body.classList.remove("no-scroll");
      setBarHidden(true);

      window.setTimeout(() => {
        setHiding(true);
        onComplete?.();
        window.setTimeout(() => {
          setGone(true);
        }, 800);
      }, 450);
    };

    const waitForReady = async () => {
      const minDisplay = new Promise((r) => window.setTimeout(r, 650));
      const fontsReady =
        typeof document !== "undefined" && "fonts" in document
          ? document.fonts.ready.catch(() => undefined)
          : Promise.resolve();
      const docLoaded =
        document.readyState === "complete"
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              window.addEventListener("load", () => resolve(), { once: true });
              window.setTimeout(resolve, 2500);
            });

      await Promise.all([minDisplay, fontsReady, docLoaded]);
      finishPreloader();
    };

    waitForReady();

    return () => {
      window.clearInterval(tick);
      document.body.classList.remove("no-scroll");
    };
  }, [onComplete]);

  if (gone) return null;

  return (
    <div
      className={`preloader${hiding ? " hide" : ""}`}
      style={{
        transition: "all 0.5s ease",
        pointerEvents: hiding ? "none" : "auto",
      }}
      aria-hidden={hiding}
    >
      <div className="diagonal-top">
        <h3 className="heading-3 preloader-text">kalm moments</h3>
      </div>
      <div
        className="progress-bar"
        style={{
          width: barWidth,
          opacity: barHidden ? 0 : 1,
        }}
      />
      <div className="diagonal-bottom">
        <h1
          className="heading-3 preloader-text-top"
          style={{ transition: "all 0.4s ease" }}
        >
          {percent}%
        </h1>
      </div>
    </div>
  );
}
