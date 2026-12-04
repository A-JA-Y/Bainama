"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Carousel({ label, children, className = "" }) {
  const track = useRef(null);
  // Arrows only when there is something to scroll to; a strip whose items all fit shows none.
  const [overflows, setOverflows] = useState(true);
  useEffect(() => {
    const element = track.current;
    if (!element) return undefined;
    const measure = () => setOverflows(element.scrollWidth > element.clientWidth + 4);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [children]);
  const move = (direction) => {
    const element = track.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth * 0.9, behavior: "smooth" });
  };
  return (
    <div className={`carousel ${className}`.trim()} role="region" aria-roledescription="carousel" aria-label={label}>
      {overflows ? (
        <button type="button" className="carousel__btn carousel__btn--prev" aria-label="Previous" onClick={() => move(-1)}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
      ) : null}
      <div className="carousel__track" ref={track} tabIndex={overflows ? 0 : undefined}>
        {children}
      </div>
      {overflows ? (
        <button type="button" className="carousel__btn carousel__btn--next" aria-label="Next" onClick={() => move(1)}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
