"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SparkleIcon from "@/components/site/SparkleIcon";

// The search page already has the question box at the top, and on the map
// the button would sit on the map's credit line.
const HIDDEN_ON = ["/search", "/map"];

/** The floating orange button, bottom right on most pages, that opens the search by question. */
export default function AskPill() {
  const pathname = usePathname();
  if (HIDDEN_ON.includes(pathname)) return null;
  return (
    <Link href="/search" className="floating-pill" prefetch={false}>
      <SparkleIcon />
      Ask Bainama
    </Link>
  );
}
