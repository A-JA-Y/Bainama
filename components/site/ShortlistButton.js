"use client";

import { Heart } from "lucide-react";
import { toggleShortlist, useShortlist } from "@/lib/shortlist";

/** Heart toggle. `variant="pill"` renders the labelled button used on project pages. */
export default function ShortlistButton({ slug, name, variant = "icon" }) {
  const list = useShortlist();
  const saved = list.includes(slug);
  const label = saved ? `Remove ${name} from shortlist` : `Add ${name} to shortlist`;

  if (variant === "pill") {
    return (
      <button type="button" className="shortlist-pill" aria-pressed={saved} onClick={() => toggleShortlist(slug)}>
        <Heart size={16} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
        {saved ? "Shortlisted" : "Shortlist"}
      </button>
    );
  }

  return (
    <button type="button" className="heart-btn" aria-pressed={saved} aria-label={label} title={label} onClick={() => toggleShortlist(slug)}>
      <Heart size={18} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
    </button>
  );
}
