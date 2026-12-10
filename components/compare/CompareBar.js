"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scale, X } from "lucide-react";
import { COMPARE_MAX, comparePath } from "@/lib/compare";
import { clearCompare, removeFromCompare, useCompare, useCompareFull } from "@/lib/compare-store";

/** The bar that follows the visitor once they have picked a project to compare. */
export default function CompareBar() {
  const list = useCompare();
  const full = useCompareFull();
  const pathname = usePathname();
  // The compare page shows the selection itself.
  if (!list.length || pathname === "/compare") return null;

  const note = full
    ? `You can compare ${COMPARE_MAX} at a time. Remove one to add another.`
    : list.length === 1
      ? "Pick one more to compare"
      : "";
  return (
    <aside className="compare-bar" aria-label="Projects picked to compare">
      <span className="compare-bar__count">
        <Scale size={17} aria-hidden="true" />
        {list.length} of {COMPARE_MAX}
      </span>
      <ul className="compare-bar__items">
        {list.map((item) => (
          <li key={item.slug}>
            <span>{item.name}</span>
            <button type="button" aria-label={`Remove ${item.name} from comparison`} onClick={() => removeFromCompare(item.slug)}>
              <X size={14} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <p className="compare-bar__note" role="status">
        {note}
      </p>
      <div className="compare-bar__actions">
        <button type="button" className="compare-bar__clear" onClick={() => clearCompare()}>
          Clear
        </button>
        {list.length > 1 ? (
          <Link className="btn btn--gold btn--sm" href={comparePath(list.map((item) => item.slug))}>
            Compare {list.length}
          </Link>
        ) : (
          <Link className="btn btn--outline btn--sm" href={comparePath(list.map((item) => item.slug))}>
            View
          </Link>
        )}
      </div>
    </aside>
  );
}
