"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Jump instead of gliding for people who have asked their device for less motion.
const scrollStyle = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

/** Sticky in-page navigation; highlights the section in view. tabs: [{ id, label }] */
export default function SectionTabs({ tabs }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const track = useRef(null);

  useEffect(() => {
    const sections = tabs.map((tab) => document.getElementById(tab.id)).filter(Boolean);
    if (!sections.length || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-140px 0px -55% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [tabs]);

  useEffect(() => {
    const link = track.current?.querySelector(`[data-tab="${active}"]`);
    if (!link || !track.current) return;
    const linkBox = link.getBoundingClientRect();
    const trackBox = track.current.getBoundingClientRect();
    if (linkBox.left < trackBox.left || linkBox.right > trackBox.right) {
      track.current.scrollBy({ left: linkBox.left - trackBox.left - 8, behavior: scrollStyle() });
    }
  }, [active]);

  const move = (direction) => track.current?.scrollBy({ left: direction * 240, behavior: scrollStyle() });

  return (
    <nav className="p-tabs" aria-label="Sections on this page">
      <div className="container p-tabs__inner">
        <button type="button" className="p-tabs__arrow" onClick={() => move(-1)} aria-label="Scroll sections left">
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <div className="p-tabs__track" ref={track}>
          {tabs.map((tab) => (
            <a key={tab.id} data-tab={tab.id} href={`#${tab.id}`} className={`p-tab${active === tab.id ? " is-active" : ""}`} aria-current={active === tab.id ? "location" : undefined}>
              {tab.label}
            </a>
          ))}
        </div>
        <button type="button" className="p-tabs__arrow" onClick={() => move(1)} aria-label="Scroll sections right">
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
