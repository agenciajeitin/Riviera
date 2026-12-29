import React from "react";
import { RESULTS_BENEFITS } from "@/data/reference/kalmData";
import { HotspotSvg } from "../icons/KalmBrandIcons";

export function ResultsBenefitsSection() {
  return (
    <section id="resultAndBenefit" className="services section nav--light">
      <div className="svg1">
        <div className="code-embed w-embed">
          <HotspotSvg />
        </div>
      </div>

      <div className="service__details">
        <div className="service__detail--wrapper">
          {RESULTS_BENEFITS.map((item) => (
            <div key={item.id} className={`service__detail--item ${item.itemClass}`}>
              <h2 className="service__detail--heading">{item.heading}</h2>
              <div className="rich-text-block w-richtext">
                <p>{item.description}</p>
              </div>
              <a href="#booking" className="service__details--btn w-button">
                Download Brochure
              </a>
            </div>
          ))}
        </div>
      </div>

      {RESULTS_BENEFITS.map((item) => (
        <div
          key={item.id}
          className={`service__item ${item.itemClass}${
            item.serviceItemExtraClass ? ` ${item.serviceItemExtraClass}` : ""
          }`}
        >
          <div className="service__detail--wrapper-mobile">
            <div className={`service__detail--item ${item.itemClass}`}>
              <h2 className="service__detail--heading">{item.heading}</h2>
              <div className="rich-text-block w-richtext">
                <p className={item.mobileParagraphClass}>{item.description}</p>
              </div>
              <a href="#booking" className="service__details--btn w-button">
                Download Brochure
              </a>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
