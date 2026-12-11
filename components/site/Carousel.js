"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

// Jump instead of gliding for people who have asked their device for less motion.
const scrollStyle = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

// The row snaps to its first card, which sits a few pixels in from the edge,
// so "at the end" allows that much play.
const SLACK = 8;

/**
 * A row of cards that scrolls sideways and shows the edge of the next one.
 * Phones swipe it; wide screens also get round arrow buttons at the sides.
 * An arrow fades when the row is already at that end, and both are hidden
 * when every card fits without scrolling.
 * className "carousel--bleed" lets the row run to both edges of a phone screen.
 */
export default function Carousel({ label, children, className = "" }) {
  const track = useRef(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const element = track.current;
    if (!element) return undefined;
    const measure = () => {
      const furthest = element.scrollWidth - element.clientWidth;
      const start = element.scrollLeft <= SLACK;
      const end = element.scrollLeft >= furthest - SLACK;
      setEnds((current) => (current.start === start && current.end === end ? current : { start, end }));
    };
    element.addEventListener("scroll", measure, { passive: true });
    // The observer also reports once when it starts, which takes the first measurement.
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, []);

  const move = (direction) => {
    const element = track.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth * 0.9, behavior: scrollStyle() });
  };

  const fits = ends.start && ends.end;
  return (
    <div className={`carousel ${className}${fits ? " carousel--fits" : ""}`.trim()} role="region" aria-roledescription="carousel" aria-label={label}>
      {/* aria-disabled, not disabled: a button that vanishes from the tab order mid-use drops keyboard focus. */}
      <button type="button" className="carousel__btn carousel__btn--prev" aria-label="Previous" aria-disabled={ends.start} onClick={() => move(-1)}>
        <ArrowLeft size={16} aria-hidden="true" />
      </button>
      <div className="carousel__track" ref={track} tabIndex={0}>
        {children}
      </div>
      <button type="button" className="carousel__btn carousel__btn--next" aria-label="Next" aria-disabled={ends.end} onClick={() => move(1)}>
        <ArrowRight size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
