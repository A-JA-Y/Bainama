import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Page numbers with Previous and Next. `href(number)` gives the address of a page. */
export default function Pagination({ page, pages, href }) {
  if (pages < 2) return null;
  // Every page when there are few; otherwise the first, the last and those around the current one, with gaps shown as an ellipsis.
  const all = Array.from({ length: pages }, (_, index) => index + 1);
  const shown = pages <= 7 ? all : all.filter((number) => number === 1 || number === pages || Math.abs(number - page) <= 1);
  return (
    <nav className="pager" aria-label="Pages">
      {page > 1 ? (
        <Link className="pager__step" href={href(page - 1)} rel="prev">
          <ChevronLeft size={16} aria-hidden="true" /> Previous
        </Link>
      ) : null}
      <ol className="pager__pages">
        {shown.map((number, index) => (
          <li key={number}>
            {index && number - shown[index - 1] > 1 ? <span className="pager__gap">…</span> : null}
            {number === page ? (
              <span className="pager__page is-active" aria-current="page">
                {number}
              </span>
            ) : (
              <Link className="pager__page" href={href(number)} aria-label={`Page ${number}`}>
                {number}
              </Link>
            )}
          </li>
        ))}
      </ol>
      {page < pages ? (
        <Link className="pager__step" href={href(page + 1)} rel="next">
          Next <ChevronRight size={16} aria-hidden="true" />
        </Link>
      ) : null}
    </nav>
  );
}
