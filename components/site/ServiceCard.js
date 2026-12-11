import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";

/**
 * The category card: a tinted top with a title and two lines of text, a list
 * of rows, and one outlined button.
 *
 * tone: "mint", "neutral" or "peach", to match the section it sits in.
 * rows: [{ label, href? }]. A row with an href is a link with an arrow; a row
 * without one states a fact and gets a tick.
 * action: { href, label, about? }. `about` is read out after the label, so the
 * button makes sense on its own ("View all: Warehouses").
 */
export default function ServiceCard({ tone = "mint", title, meta, text, rows = [], action, headingLevel = 3 }) {
  const Heading = `h${headingLevel}`;
  return (
    <article className={`service-card${tone === "mint" ? "" : ` service-card--${tone}`}`}>
      <div className="service-card__top">
        {meta ? <p className="service-card__meta">{meta}</p> : null}
        <Heading className="service-card__title">{title}</Heading>
        {text ? <p className="service-card__desc">{text}</p> : null}
      </div>
      <div className="service-card__body">
        {rows.length ? (
          <ul className="service-list">
            {rows.map((row) => (
              <li key={row.href || row.label}>
                {row.href ? (
                  <Link href={row.href}>
                    <span>{row.label}</span>
                    <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                ) : (
                  <span className="service-list__row">
                    <Check size={16} strokeWidth={2} aria-hidden="true" />
                    <span>{row.label}</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : null}
        {action ? (
          <div className="service-card__foot">
            <Link className="btn-outline-orange" href={action.href}>
              {action.label}
              {action.about ? <span className="visually-hidden">: {action.about}</span> : null}
            </Link>
          </div>
        ) : null}
      </div>
    </article>
  );
}
