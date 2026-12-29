import React from "react";
import { SITE_ASSETS } from "@/data/reference/kalmData";

export function OurStorySection() {
  return (
    <section className="our__story section nav--dark">
      <div className="our__story--left">
        <div className="mobile__content">
          <h2 className="heading-8">
            discover peace and calm: your escape to bliss at kalm moments
          </h2>
        </div>
        <img
          src={SITE_ASSETS.storyBotanicalSvg}
          loading="lazy"
          width={303}
          alt=""
          className="our__story--obj"
        />
        <div className="our__story--image" />
        <div className="our__story--image secondary--image" />
      </div>

      <div className="our__story--right">
        <div className="desktop__content">
          <h2 className="heading-8">
            Discover peace and calm: Your Escape to Bliss at Kalm Moments awaits
          </h2>
        </div>
        <p className="paragraph-2 discover__place body-text top-text">
          Welcome to your personal sleep salon and massage haven, where relaxation of the body and
          mind becomes your new weekly ritual. At Kalm Moments, you&apos;ll embark on a journey
          toward tranquility and rejuvenation.
          <br />
        </p>
        <p className="paragraph-2 discover__place body-text bottom-text">
          Explore our carefully curated packages, each crafted to cater to your unique relaxation
          needs. Our Body Massage package offers a full-body experience, targeting tension and
          promoting overall well-being. The Hair Massage package focuses on soothing the scalp,
          enhancing circulation, and providing a sense of deep relaxation. For a rejuvenating facial
          experience, our Face Massage package revitalizes your skin, leaving it glowing and
          refreshed.
        </p>
      </div>
    </section>
  );
}
