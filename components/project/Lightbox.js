"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Img from "@/components/site/Img";

/** Full-screen photo viewer. images: [{ src, alt, caption }] */
export default function Lightbox({ images, index, onIndex, onClose }) {
  const closeButton = useRef(null);
  const count = images.length;
  const image = images[index];

  useEffect(() => {
    const previous = document.activeElement;
    closeButton.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onIndex((index + 1) % count);
      if (event.key === "ArrowLeft") onIndex((index - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, count, onIndex, onClose]);

  if (!image) return null;
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <button type="button" className="lightbox__close" ref={closeButton} onClick={onClose} aria-label="Close photo viewer">
        <X size={24} aria-hidden="true" />
      </button>
      {count > 1 ? (
        <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => onIndex((index - 1 + count) % count)} aria-label="Previous photo">
          <ChevronLeft size={28} aria-hidden="true" />
        </button>
      ) : null}
      <figure className="lightbox__figure">
        <div className="lightbox__img">
          <Img key={image.src} src={image.src} alt={image.alt || ""} fill sizes="100vw" quality={75} />
        </div>
        <figcaption>
          {image.caption || image.alt}
          <span>
            {index + 1} / {count}
          </span>
        </figcaption>
      </figure>
      {count > 1 ? (
        <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => onIndex((index + 1) % count)} aria-label="Next photo">
          <ChevronRight size={28} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
