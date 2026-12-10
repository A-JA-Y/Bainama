"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Jump instead of gliding for people who have asked their device for less motion.
const scrollStyle = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

export default function Carousel({ label, children, className = "" }) {
  const track = useRef(null);
  const move = (direction) => {
    const element = track.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth * 0.9, behavior: scrollStyle() });
  };
  return (
    <div className={`carousel ${className}`.trim()} role="region" aria-roledescription="carousel" aria-label={label}>
      <button type="button" className="carousel__btn carousel__btn--prev" aria-label="Previous" onClick={() => move(-1)}>
        <ChevronLeft size={22} aria-hidden="true" />
      </button>
      <div className="carousel__track" ref={track} tabIndex={0}>
        {children}
      </div>
      <button type="button" className="carousel__btn carousel__btn--next" aria-label="Next" onClick={() => move(1)}>
        <ChevronRight size={22} aria-hidden="true" />
      </button>
    </div>
  );
}
