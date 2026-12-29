import React from "react";
import { GALLERY_ITEMS } from "@/data/reference/kalmData";

export function GallerySection() {
  return (
    <section className="our__gallery section nav--light">
      <div id="Gallery" className="our__gallery--rel asd">
        {GALLERY_ITEMS.map((itemClass, idx) => (
          <div key={`${itemClass}-${idx}`} className={`our__gallery--item ${itemClass}`} />
        ))}
      </div>
    </section>
  );
}
