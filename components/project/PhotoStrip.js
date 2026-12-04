"use client";

import { useState } from "react";
import Lightbox from "@/components/project/Lightbox";
import Carousel from "@/components/site/Carousel";
import Img from "@/components/site/Img";

export default function PhotoStrip({ images, label }) {
  const [open, setOpen] = useState(-1);
  if (!images.length) return null;
  return (
    <>
      <Carousel label={label} className="photo-strip">
        {images.map((image, index) => (
          <button key={`${image.src}-${index}`} type="button" className="photo-strip__item" onClick={() => setOpen(index)} aria-label={`Open ${image.alt || `photo ${index + 1}`}`}>
            <Img src={image.src} alt={image.alt || ""} fill sizes="(max-width: 640px) 80vw, 280px" quality={60} />
          </button>
        ))}
      </Carousel>
      {open >= 0 ? <Lightbox images={images} index={open} onIndex={setOpen} onClose={() => setOpen(-1)} /> : null}
    </>
  );
}
