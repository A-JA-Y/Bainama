"use client";

import { Scale } from "lucide-react";
import { toggleCompare, useCompare } from "@/lib/compare-store";

/** Adds a project to (or takes it out of) the comparison. `variant="pill"` is the labelled button on project pages. */
export default function CompareButton({ slug, name, variant = "icon" }) {
  const picked = useCompare().some((item) => item.slug === slug);
  const label = picked ? `Remove ${name} from comparison` : `Add ${name} to comparison`;
  const toggle = () => toggleCompare({ slug, name });

  if (variant === "pill") {
    return (
      <button type="button" className="shortlist-pill compare-pill" aria-pressed={picked} onClick={toggle}>
        <Scale size={16} aria-hidden="true" />
        {picked ? "In comparison" : "Compare"}
      </button>
    );
  }
  return (
    <button type="button" className="heart-btn compare-btn" aria-pressed={picked} aria-label={label} title={label} onClick={toggle}>
      <Scale size={18} aria-hidden="true" />
    </button>
  );
}
