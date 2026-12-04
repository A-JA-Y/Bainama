import Breadcrumbs from "@/components/site/Breadcrumbs";
import Img from "@/components/site/Img";
import PhotoCredit from "@/components/site/PhotoCredit";

/**
 * Dark hero used by hub, area, guide and listing-index pages.
 * photo: { src, author?, ... } from data/content/photos.js or a project image.
 */
export default function PageHero({ title, lede, crumbs = [], photo, eyebrow, meta = [], children }) {
  return (
    <section className="page-hero">
      {photo?.src ? (
        <div className="page-hero__bg">
          <Img src={photo.src} alt="" fill sizes="100vw" quality={60} loading="eager" fetchPriority="high" />
        </div>
      ) : null}
      {photo?.author ? <PhotoCredit photo={photo} /> : null}
      <div className="container page-hero__inner">
        <Breadcrumbs items={crumbs} light />
        {eyebrow ? <p className="eyebrow eyebrow--light">{eyebrow}</p> : null}
        <h1>{title}</h1>
        {lede ? <p className="page-hero__lede">{lede}</p> : null}
        {meta.length ? (
          <div className="page-hero__meta">
            {meta.map((item) => (
              <span key={item.key || item.text}>
                {item.icon || null}
                {item.text}
              </span>
            ))}
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}
