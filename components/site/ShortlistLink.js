"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useShortlist } from "@/lib/shortlist";

export default function ShortlistLink() {
  const list = useShortlist();
  return (
    <Link href="/shortlist" className="icon-btn" aria-label={`Shortlist (${list.length} saved)`}>
      <Heart size={22} strokeWidth={1.75} aria-hidden="true" />
      {list.length > 0 ? <span className="icon-btn__count">{list.length}</span> : null}
    </Link>
  );
}
