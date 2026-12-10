"use client";

import { memo } from "react";
import Link from "next/link";
import { Building2, Check, MapPin } from "lucide-react";
import CompareButton from "@/components/compare/CompareButton";
import Img from "@/components/site/Img";
import ShortlistButton from "@/components/site/ShortlistButton";

/** One search result: a project or a commercial listing, in the site's project-card style. */
function SearchCard({ item, why = [], active = false, eager = false, onHover }) {
  return (
    <article
      className={`project-card search-card${active ? " is-active" : ""}`}
      onMouseEnter={() => onHover?.(item.id)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={() => onHover?.(item.id)}
      onBlur={() => onHover?.(null)}
    >
      <div className="project-card__media">
        {item.image ? <Img src={item.image} alt="" fill sizes="(max-width: 640px) 90vw, (max-width: 1100px) 46vw, 360px" quality={60} loading={eager ? "eager" : "lazy"} /> : null}
      </div>
      <div className="project-card__badges">
        {item.badge ? <span className="badge badge--sale">{item.badge}</span> : null}
        {item.type === "listing" ? <span className="badge badge--gold">{item.kindLabel}</span> : null}
        {item.featured ? <span className="badge badge--featured">Featured</span> : null}
      </div>
      <div className="project-card__body">
        <h3 className="project-card__title">
          <Link href={item.href}>{item.title}</Link>
        </h3>
        <p className="project-card__price">{item.priceLabel}</p>
        {item.where ? (
          <p className="project-card__row">
            <MapPin size={15} aria-hidden="true" /> {item.where}
          </p>
        ) : null}
        {item.detail ? (
          <p className="project-card__row">
            <Building2 size={15} aria-hidden="true" /> {item.detail}
          </p>
        ) : null}
        {why.length ? (
          <p className="search-card__why">
            <Check size={15} aria-hidden="true" /> {why.join(" · ")}
          </p>
        ) : null}
      </div>
      {item.type === "project" ? (
        <div className="project-card__shortlist">
          <CompareButton slug={item.slug} name={item.title} />
          <ShortlistButton slug={item.slug} name={item.title} />
        </div>
      ) : null}
    </article>
  );
}

export default memo(SearchCard);
