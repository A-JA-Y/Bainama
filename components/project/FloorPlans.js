"use client";

import { useState } from "react";
import { ZoomIn } from "lucide-react";
import Lightbox from "@/components/project/Lightbox";
import Img from "@/components/site/Img";

/** Tabs per unit plan (plus the master plan), like the reference page. plans: [{ src, label }] */
export default function FloorPlans({ plans }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  if (!plans.length) return null;
  const current = plans[Math.min(active, plans.length - 1)];
  const images = plans.map((plan) => ({ src: plan.src, alt: plan.label, caption: plan.label }));
  return (
    <div className="floor-plans">
      <div className="floor-plans__tabs" role="tablist" aria-label="Floor plans">
        {plans.map((plan, index) => (
          <button
            key={`${plan.src}-${index}`}
            type="button"
            role="tab"
            id={`plan-tab-${index}`}
            aria-selected={index === active}
            aria-controls="plan-panel"
            className={`plan-tab${index === active ? " is-active" : ""}`}
            onClick={() => setActive(index)}
          >
            {plan.label}
          </button>
        ))}
      </div>
      <div id="plan-panel" role="tabpanel" aria-labelledby={`plan-tab-${active}`} className="floor-plans__panel">
        <button type="button" className="floor-plans__image" onClick={() => setOpen(true)} aria-label={`Enlarge ${current.label}`}>
          <Img key={current.src} src={current.src} alt={current.label} fill sizes="(max-width: 1000px) 92vw, 800px" quality={75} />
          <span className="floor-plans__zoom">
            <ZoomIn size={16} aria-hidden="true" /> Enlarge
          </span>
        </button>
        <p className="floor-plans__label">{current.label}</p>
      </div>
      {open ? <Lightbox images={images} index={active} onIndex={setActive} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}
