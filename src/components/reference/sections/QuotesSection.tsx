import React from "react";
import { SITE_ASSETS } from "@/data/reference/kalmData";

export function QuotesSection() {
  return (
    <section className="quotes section nav--dark">
      <img
        src={SITE_ASSETS.quoteBotanicalSvg}
        loading="lazy"
        width={58.5}
        alt=""
        className="quotes__logo"
      />
      <h2 className="quotes__heading">
        “everyone deserves a space to reconnect with their inner peace. At the heart of Kalm Moments
        we weave stories of care, comfort, and renewal.“
      </h2>
      <p className="quotes__founder">
        <span> </span>Tangmo, Founder
      </p>
    </section>
  );
}
