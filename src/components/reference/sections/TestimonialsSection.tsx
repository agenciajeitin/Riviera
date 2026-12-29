import React from "react";
import {
  SITE_ASSETS,
  TESTIMONIALS_PRIMARY,
  TESTIMONIALS_SECONDARY,
  TestimonialItem,
} from "@/data/reference/kalmData";

function TestimonialCard({ item }: { item: TestimonialItem }) {
  return (
    <div className={item.itemClass}>
      <div className="div-block-54">
        <h3 className="heading-14">{item.author}</h3>
        <img
          src={SITE_ASSETS.fiveStarsSvg}
          loading="lazy"
          width={54.5}
          alt="5 star rating"
          className="image-25"
        />
      </div>
      <p className={item.paragraphClass}>{item.quote}</p>
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <div className="testimonials section nav--dark">
      <div className="testimonial--heading">
        <div className="div-block-56">
          <p className="testimonials--description paragraph-2">
            Kalm Moments’s Testimonials
            <br />
          </p>
          <h2 className="testimonials__heading">what our clients say about us</h2>
        </div>
      </div>

      <div className="div-block-55">
        <div className="testimonial--rel-wrapper">
          {TESTIMONIALS_PRIMARY.map((item, idx) => (
            <TestimonialCard key={`p-${idx}`} item={item} />
          ))}
        </div>

        <div className="testimonial--rel-wrapper hide--on-mobile" aria-hidden="true">
          {TESTIMONIALS_SECONDARY.map((item, idx) => (
            <TestimonialCard key={`s-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}
