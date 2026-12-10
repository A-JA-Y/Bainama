"use client";

import { useEffect, useState } from "react";
import { PhoneCall } from "lucide-react";

/**
 * Phones and tablets: keeps the price and the call-back button in reach, because the enquiry form
 * sits at the end of a long page there. Steps aside while the form or the footer is on screen.
 */
export default function StickyEnquire({ price, name }) {
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const targets = [document.getElementById("enquire"), document.querySelector(".site-footer")].filter(Boolean);
    if (!targets.length || typeof IntersectionObserver === "undefined") return undefined;
    const onScreen = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? onScreen.add(entry.target) : onScreen.delete(entry.target)));
      setCovered(onScreen.size > 0);
    });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`p-cta${covered ? " is-off" : ""}`} role="region" aria-label={`Enquire about ${name}`}>
      <p className="p-cta__price">
        <span>Price</span>
        <strong>{price}</strong>
      </p>
      <a className="btn" href="#enquire">
        <PhoneCall size={16} aria-hidden="true" /> Get a call back
      </a>
    </div>
  );
}
