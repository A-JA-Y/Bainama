"use client";

import { useState } from "react";
import { Images } from "lucide-react";
import Lightbox from "@/components/project/Lightbox";
import Img from "@/components/site/Img";

/** Hero grid: one large picture and up to three smaller ones; every tile opens the viewer. */
export default function ProjectGallery({ images, heroCaption = "" }) {
  const [open, setOpen] = useState(-1);
  const tiles = images.slice(0, 4);
  if (!tiles.length) return null;
  return (
    <>
      <div className={`p-gallery p-gallery--${tiles.length}`}>
        {tiles.map((image, index) => (
          <button
            key={`${image.src}-${index}`}
            type="button"
            className={`p-gallery__tile p-gallery__tile--${index}`}
            onClick={() => setOpen(index)}
            aria-label={`Open photo ${index + 1} of ${images.length}${image.alt ? `: ${image.alt}` : ""}`}
          >
            <Img
              src={image.src}
              alt={image.alt || ""}
              fill
              sizes={index === 0 ? "(max-width: 900px) 100vw, 860px" : "(max-width: 900px) 34vw, 430px"}
              quality={index === 0 ? 75 : 60}
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : undefined}
            />
            {index === 0 && heroCaption ? <span className="p-gallery__caption">{heroCaption}</span> : null}
            {index === tiles.length - 1 && images.length > 1 ? (
              <span className="p-gallery__more">
                <Images size={16} aria-hidden="true" /> {images.length} photos
              </span>
            ) : null}
          </button>
        ))}
      </div>
      {open >= 0 ? <Lightbox images={images} index={open} onIndex={setOpen} onClose={() => setOpen(-1)} /> : null}
    </>
  );
}
