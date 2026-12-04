import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  BedDouble,
  Building2,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  MapPin,
  PhoneCall,
  Tag,
} from "lucide-react";
import Amenities from "@/components/project/Amenities";
import EmiCalculator from "@/components/project/EmiCalculator";
import FloorPlans from "@/components/project/FloorPlans";
import PhotoStrip from "@/components/project/PhotoStrip";
import ProjectGallery from "@/components/project/ProjectGallery";
import ReraQr from "@/components/project/ReraQr";
import SectionTabs from "@/components/project/SectionTabs";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import Carousel from "@/components/site/Carousel";
import FaqList from "@/components/site/FaqList";
import Img from "@/components/site/Img";
import LeadForm from "@/components/site/LeadForm";
import ProjectCard from "@/components/site/ProjectCard";
import ShortlistButton from "@/components/site/ShortlistButton";
import { getArea } from "@/data/content/areas";
import { citySlug, isNcr } from "@/lib/catalog";
import { formatDate, keepUnits } from "@/lib/format";
import { getProject, getProjects } from "@/lib/projects";
import { reraPortal } from "@/lib/rera";
import { pageMetadata } from "@/lib/seo";
import "./project.css";

export async function generateStaticParams() {
  return (await getProjects()).map((project) => ({ slug: project.slug }));
}

function locationLine(project) {
  return [project.locality, project.city].filter(Boolean).join(", ");
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found" };
  const where = locationLine(project);
  const title = `${project.name}${where && !project.name.toLowerCase().includes((project.locality || "").toLowerCase()) ? `, ${where}` : ""}: price, floor plans, RERA`;
  const description = (project.summary || `${project.name} by ${project.developer.name} in ${where}.`).slice(0, 300);
  return pageMetadata({ title, description, path: `/projects/${project.slug}`, image: project.images.hero });
}

const UNIT_WORD = { Apartments: "Apartments", Condominiums: "Condominium homes", Villas: "Villas", "Row Villas": "Row villas", Penthouses: "Penthouses", Plots: "Plots", Township: "Homes", "Villa Stay": "Holiday villa" };

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const all = await getProjects();
  const area = getArea(project.area);
  const where = locationLine(project);
  const { images } = project;

  const galleryImages = [
    { src: images.hero, alt: `${project.name}${images.heroCaption ? ` (${images.heroCaption.toLowerCase()})` : ""}`, caption: images.heroCaption ? `${project.name}: ${images.heroCaption}` : project.name },
    ...images.gallery.map((image) => ({ src: image.src, alt: image.alt || project.name, caption: image.alt || project.name })),
  ];
  const plans = [
    ...images.floorPlans.map((plan) => ({ src: plan.src, label: plan.label })),
    ...(images.masterPlan ? [{ src: images.masterPlan, label: "Master plan" }] : []),
  ];
  const tileImages = images.masterPlan && galleryImages.length >= 3
    ? [...galleryImages.slice(0, 3), { src: images.masterPlan, alt: `${project.name} master plan`, caption: "Master plan" }, ...galleryImages.slice(3)]
    : galleryImages;

  const sameCity = all.filter((item) => item.slug !== project.slug && item.city === project.city);
  const sameDeveloper = all.filter((item) => item.slug !== project.slug && item.city !== project.city && item.developer.slug === project.developer.slug);
  const related = [
    ...sameCity,
    ...sameDeveloper,
    ...all.filter((item) => item.slug !== project.slug && item.featured && item.city !== project.city && item.developer.slug !== project.developer.slug),
  ].slice(0, 8);
  // Only call them "related" when they share the city or the developer; otherwise they are simply other projects.
  const relatedTitle = sameCity.length || sameDeveloper.length ? "Related projects" : "More projects on Bainama";
  const developerProjects = all.filter((item) => item.developer.slug === project.developer.slug).length;

  const unitWord = UNIT_WORD[project.propertyType] || project.propertyType || "Homes";
  const isHoliday = project.category === "Holiday Home";
  const typology = project.typology.join(", ");
  // "3, 4 BHK apartments and villas" when a project mixes flats with villas.
  const hasVillas = project.typology.some((item) => /villa/i.test(item)) || project.configurations.some((row) => /villa/i.test(row.type));
  const typologyText = typology.replace(/,?\s*(?:Row\s+)?Villas?\b/gi, "").replace(/^,\s*|,\s*$/g, "").trim();
  const unitText = hasVillas && project.propertyType === "Apartments" ? "apartments and villas" : unitWord.toLowerCase();
  const subtitle = keepUnits(`${project.name}: ${(hasVillas && project.propertyType === "Apartments" ? typologyText : typology) ? `${hasVillas && project.propertyType === "Apartments" ? typologyText : typology} ` : ""}${unitText}${isHoliday ? "" : " for sale"}${where ? ` in ${where}` : ""}`);
  const hasPrice = Boolean(project.price.from) || (project.price.display && project.price.display !== "Price on request");
  const priceMarked = project.configurations.some((row) => String(row.price || "").includes("*"));

  const summaryRows = [
    ["Property category", project.category],
    ["Property type", project.propertyType],
    ["Possession", project.possession],
    ["Size range", project.carpetArea],
    ["Land area", project.landArea],
    ["Towers", project.towers],
    ["Homes", project.units],
    ["Floors", project.floors],
    ["Price per sq ft", project.price.perSqft],
    ["Developer", project.developer.name],
  ]
    .filter(([, value]) => value)
    .map(([label, value]) => [label, keepUnits(value)]);

  const portal = reraPortal(project.rera[0]?.authority, project.state);
  const description = project.description.length ? project.description : [project.summary].filter(Boolean);

  const tabs = [
    { id: "about", label: "Description" },
    project.amenities.length ? { id: "amenities", label: "Amenities" } : null,
    { id: "floor-plans", label: "Floor Plans" },
    isHoliday ? null : { id: "rera", label: "RERA Details" },
    { id: "builder", label: "Builder" },
    galleryImages.length > 1 ? { id: "photos", label: "Gallery" } : null,
    { id: "location", label: "Location Map" },
    project.faqs.length ? { id: "faq", label: "FAQ" } : null,
    { id: "download", label: "Download" },
  ].filter(Boolean);

  const crumbs = [
    { name: "Projects", path: "/projects" },
    ...(project.city ? [{ name: project.city, path: `/projects?city=${citySlug(project.city)}` }] : []),
    { name: project.name, path: `/projects/${project.slug}` },
  ];
  // 80% of the starting price; ₹1 Cr when the price is on request.
  const loanDefault = project.price.from ? Math.round(project.price.from * 0.8) : 10000000;

  return (
    <div className="project-page">
      <div className="container p-head">
        <Breadcrumbs items={crumbs} />
        <div className="p-head__row">
          <div>
            <h1 className="p-title">{project.name}</h1>
            <p className="p-address">
              {project.address || where}
              <MapPin size={16} aria-hidden="true" />
              <a href="#location">See location</a>
            </p>
          </div>
          <Link href={`/developers/${project.developer.slug}`} className={`p-dev-badge${project.developer.logo ? "" : " p-dev-badge--text"}`} title={`More projects by ${project.developer.name}`}>
            {project.developer.logo ? (
              <Img src={project.developer.logo} alt={project.developer.name} width={150} height={64} style={{ objectFit: "contain", width: "auto", height: 56 }} />
            ) : (
              <span className="p-dev-badge__name">{project.developer.name}</span>
            )}
          </Link>
        </div>
        <div className="p-head__actions">
          <ShortlistButton slug={project.slug} name={project.name} variant="pill" />
          {project.status ? <span className="badge badge--sale">{project.status}</span> : null}
          {isNcr(project) && area ? (
            <Link className="badge" href={`/areas/${area.slug}`}>
              {area.name} area guide
            </Link>
          ) : null}
        </div>
      </div>

      <div className="container">
        <ProjectGallery images={tileImages} heroCaption={images.heroCaption} />
      </div>

      <div className="container p-overview">
        <div className="p-card p-price">
          <div className="p-price__top">
            <div>
              <p className="p-price__label">
                <Tag size={16} aria-hidden="true" /> Price
              </p>
              <p className="p-price__value">{project.price.display}</p>
              {project.price.perSqft ? <p className="p-price__sub">{project.price.perSqft}</p> : null}
            </div>
            <ul className="p-price__facts">
              {typology ? (
                <li>
                  <BedDouble size={17} aria-hidden="true" />
                  <span>
                    <strong>Typology:</strong> {typology}
                  </span>
                </li>
              ) : null}
              <li>
                <Building2 size={17} aria-hidden="true" />
                <span>
                  <strong>Project status:</strong> {project.status || "Not stated by the developer"}
                </span>
              </li>
            </ul>
            <div className="p-price__actions">
              <a className="btn btn--outline" href="#rera">
                RERA details <ChevronRight size={16} aria-hidden="true" />
              </a>
              <a className="btn btn--outline" href="#enquire">
                <PhoneCall size={16} aria-hidden="true" /> Instant call back
              </a>
            </div>
          </div>
          <div className="p-summary">
            <h2>Quick summary</h2>
            <dl className="p-summary__grid">
              {summaryRows.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {hasPrice || project.price.note ? (
              <p className="p-asof">
                {hasPrice ? `Price as published by the developer on ${formatDate(project.price.asOf)}.` : ""}
                {project.price.note ? `${hasPrice ? " " : ""}${project.price.note}` : ""}
              </p>
            ) : null}
          </div>
        </div>
        {project.highlights.length ? (
          <aside className="p-card p-why" aria-labelledby="why-consider">
            <h2 id="why-consider">{isHoliday ? `Why stay at ${project.name}?` : `Why consider investing in ${project.name}?`}</h2>
            <ul>
              {project.highlights.map((item) => (
                <li key={item.title}>
                  <strong>{item.title}:</strong> {item.text}
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </div>

      <SectionTabs tabs={tabs} />

      <div className="container p-layout">
        <div className="p-main">
          <section id="about" className="p-section" aria-labelledby="about-title">
            <h2 id="about-title" className="p-section__head">
              About {project.name}
            </h2>
            <div className="p-section__body">
              <h3 className="p-subtitle">{subtitle}</h3>
              <div className="prose">
                {description.slice(0, 2).map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
              {description.length > 2 ? (
                <details className="more">
                  <summary>Read more about {project.name}</summary>
                  <div className="prose">
                    {description.slice(2).map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                </details>
              ) : null}
              {project.configurations.length ? (
                <>
                  <h3 className="p-minor">Price list</h3>
                  <div className="table-wrap">
                    <table className="data-table data-table--wide price-table">
                      <thead>
                        <tr>
                          <th scope="col">Configuration</th>
                          <th scope="col">Size</th>
                          <th scope="col">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {project.configurations.map((row, index) => (
                          <tr key={`${row.type}-${index}`}>
                            <td data-label="Configuration">{keepUnits(row.type)}</td>
                            <td data-label="Size">{keepUnits(row.size) || "On request"}</td>
                            <td data-label="Price">{keepUnits(row.price) || "On request"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="table-note">
                    Prices as published on {formatDate(project.price.asOf)}; they can change without notice.{priceMarked ? " * Plus applicable charges where marked." : ""}
                  </p>
                </>
              ) : null}
              {project.paymentPlan ? (
                <>
                  <h3 className="p-minor">Payment plan</h3>
                  <p className="prose">{project.paymentPlan}</p>
                </>
              ) : null}
              {project.specifications.length ? (
                <>
                  <h3 className="p-minor">Specifications</h3>
                  <dl className="spec-list">
                    {project.specifications.map((item) => (
                      <div key={item.title}>
                        <dt>{item.title}</dt>
                        <dd>{keepUnits(item.text)}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : null}
            </div>
          </section>

          {project.amenities.length ? (
            <section id="amenities" className="p-section" aria-labelledby="amenities-title">
              <h2 id="amenities-title" className="p-section__head">
                {project.name} amenities
              </h2>
              <div className="p-section__body">
                <Amenities amenities={project.amenities} />
              </div>
            </section>
          ) : null}

          <section id="floor-plans" className="p-section" aria-labelledby="plans-title">
            <h2 id="plans-title" className="p-section__head">
              {project.name} floor plans
            </h2>
            <div className="p-section__body">
              {plans.length ? (
                <FloorPlans plans={plans} />
              ) : (
                <div className="empty-state">
                  <h3>Floor plans on request</h3>
                  <p>The developer shares unit plans for {project.name} on request. Ask us and we will send the latest plans and price sheet.</p>
                  <a className="btn btn--outline" href="#enquire">
                    Request floor plans
                  </a>
                </div>
              )}
            </div>
          </section>

          {isHoliday ? null : (
          <section id="rera" className="p-section" aria-labelledby="rera-title">
            <h2 id="rera-title" className="p-section__head">
              {project.name} RERA details
            </h2>
            <div className="p-section__body rera">
              <div className="rera__facts">
                <p className="rera__label">Project name</p>
                <p className="rera__value">{project.name}</p>
                <p className="rera__label">{project.rera.length > 1 ? "RERA numbers" : "RERA no."}</p>
                {project.rera.length ? (
                  <ul className="rera__numbers">
                    {project.rera.map((item) => (
                      <li key={item.number}>
                        <strong>
                          {item.number.split("/").map((part, index, parts) => (
                            <Fragment key={index}>
                              {part}
                              {index < parts.length - 1 ? (
                                <>
                                  /<wbr />
                                </>
                              ) : null}
                            </Fragment>
                          ))}
                        </strong>
                        {item.authority ? <span>{item.authority}</span> : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rera__value">Not yet published</p>
                )}
                {project.reraNote ? <p className="rera__note">{project.reraNote}</p> : null}
                <p className="rera__note">
                  {portal ? (
                    <>
                      Check it yourself on the{" "}
                      <a href={portal.url} target="_blank" rel="noopener noreferrer">
                        {portal.name} website <ExternalLink size={13} aria-hidden="true" />
                      </a>
                      .{" "}
                    </>
                  ) : null}
                  <Link href="/guides/check-up-rera">How to check a RERA number</Link>
                </p>
              </div>
              {portal ? (
                <div className="rera__qr">
                  <ReraQr url={portal.url} label={`Open the ${portal.name} website`} />
                  <span>Scan to open {portal.name}</span>
                </div>
              ) : null}
            </div>
          </section>
          )}

          <section id="builder" className="p-section" aria-labelledby="builder-title">
            <h2 id="builder-title" className="p-section__head">
              About the developer
            </h2>
            <div className="p-section__body">
              <div className="builder">
                <div className="builder__logo">
                  {project.developer.logo ? (
                    <Img src={project.developer.logo} alt={project.developer.name} width={180} height={90} style={{ objectFit: "contain", width: "100%", height: "auto", maxHeight: 90 }} />
                  ) : (
                    <span>{project.developer.name}</span>
                  )}
                </div>
                {project.developer.stats.length ? (
                  <dl className="builder__stats">
                    {project.developer.stats.map((stat) => (
                      <div key={stat.label}>
                        <dd>{keepUnits(stat.value)}</dd>
                        <dt>{stat.label}</dt>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <dl className="builder__stats">
                    <div>
                      <dd>{developerProjects}</dd>
                      <dt>{developerProjects === 1 ? "Project on Bainama" : "Projects on Bainama"}</dt>
                    </div>
                  </dl>
                )}
              </div>
              {project.developer.about ? <p className="prose">{project.developer.about}</p> : null}
              <Link className="text-link" href={`/developers/${project.developer.slug}`}>
                All {project.developer.name} projects <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </section>

          {galleryImages.length > 1 ? (
            <section id="photos" className="p-section" aria-labelledby="photos-title">
              <h2 id="photos-title" className="p-section__head">
                {project.name} photos
              </h2>
              <div className="p-section__body">
                <PhotoStrip images={galleryImages} label={`${project.name} photos`} />
                <p className="field__hint">Images are artist&apos;s impressions or representative pictures supplied for marketing.</p>
              </div>
            </section>
          ) : null}

          <section id="location" className="p-section" aria-labelledby="location-title">
            <h2 id="location-title" className="p-section__head">
              Location map
            </h2>
            <div className="p-section__body">
              <div className="p-loc-row">
                <p>
                  <strong>Address:</strong> {project.address || where}
                </p>
                <p>
                  <strong>City:</strong> {project.city}
                </p>
              </div>
              <div className="p-map">
                <iframe
                  title={`Map of ${project.name}`}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(project.mapQuery || project.address || where)}&z=14&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              {project.nearby.length ? (
                <>
                  <h3 className="p-minor">Location advantages</h3>
                  <ul className="nearby">
                    {project.nearby.map((item) => (
                      <li key={item.place}>
                        <span>{item.place}</span>
                        {item.distance ? <strong>{keepUnits(item.distance)}</strong> : null}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
              {images.locationMap ? (
                <figure className="p-locmap">
                  <Img src={images.locationMap} alt={`${project.name} location map`} width={1200} height={800} sizes="(max-width: 1000px) 92vw, 800px" style={{ width: "100%", height: "auto" }} />
                  <figcaption>Location map from the project brochure</figcaption>
                </figure>
              ) : null}
            </div>
          </section>

          {project.faqs.length ? (
            <section id="faq" className="p-section" aria-labelledby="faq-title">
              <h2 id="faq-title" className="p-section__head">
                Frequently asked questions about {project.name}
              </h2>
              <div className="p-section__body">
                <FaqList faqs={project.faqs} numbered />
              </div>
            </section>
          ) : null}

          <section id="download" className="p-section" aria-labelledby="download-title">
            <h2 id="download-title" className="p-section__head">
              Download brochure
            </h2>
            <div className="p-section__body download">
              <div>
                <FileText size={40} strokeWidth={1.4} aria-hidden="true" />
                <p>
                  Get the latest brochure, price sheet and floor plans of {project.name}. We send them on WhatsApp or email, with the RERA
                  details and payment plan.
                </p>
                {project.brochureUrl ? (
                  <a className="btn btn--outline" href={project.brochureUrl} target="_blank" rel="noopener noreferrer">
                    <Download size={16} aria-hidden="true" /> Download brochure
                  </a>
                ) : null}
                <a className="btn btn--outline download__jump" href="#enquire">
                  Ask for the brochure <ArrowRight size={16} aria-hidden="true" />
                </a>
              </div>
              <div className="download__form">
                <LeadForm source="brochure" projectSlug={project.slug} projectName={project.name} submitLabel="Send me the brochure" showMessage={false} />
              </div>
            </div>
          </section>
        </div>

        <aside className="p-aside">
          <div id="enquire" className="p-card p-enquire">
            <h2>Interested in {project.name}?</h2>
            <p className="muted small">Share your number and an advisor will call you with prices, availability and a site-visit slot.</p>
            <LeadForm source="project" projectSlug={project.slug} projectName={project.name} messagePlaceholder="Configuration, budget or questions" />
          </div>
          <div className="p-card p-reasons">
            <h2>Why buy with Bainama?</h2>
            <ul>
              <li>
                <BadgeCheck size={18} aria-hidden="true" /> RERA registration checked before we list
              </li>
              <li>
                <BadgeCheck size={18} aria-hidden="true" /> Prices shown with the date they were checked
              </li>
              <li>
                <BadgeCheck size={18} aria-hidden="true" /> Site visits arranged at your convenience
              </li>
              <li>
                <BadgeCheck size={18} aria-hidden="true" /> Help comparing payment plans and home loans
              </li>
              <li>
                <BadgeCheck size={18} aria-hidden="true" /> One advisor from enquiry to registry
              </li>
            </ul>
            <Link className="text-link" href="/how-we-verify">
              How we verify <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {isHoliday ? null : (
            <div className="p-card p-emi-card">
              <EmiCalculator defaultAmount={loanDefault} />
            </div>
          )}
        </aside>
      </div>

      {related.length ? (
        <section className="container p-related" aria-labelledby="related-title">
          <h2 id="related-title" className="p-section__head">
            {relatedTitle}
          </h2>
          <div className="p-related__body">
            <Carousel label={relatedTitle}>
              {related.map((item) => (
                <ProjectCard key={item.slug} project={item} />
              ))}
            </Carousel>
          </div>
        </section>
      ) : null}

      <div className="container">
        <p className="p-disclaimer">
          The information on this page was compiled from the project&apos;s published marketing material on {formatDate(project.price.asOf)}.
          Images are artist&apos;s impressions or representative pictures. Prices, availability and specifications can change; confirm them with
          the developer and check the RERA registration before you book.
          {project.visitedOn ? ` Our team last visited the site on ${formatDate(project.visitedOn)}.` : ""}
        </p>
      </div>
    </div>
  );
}
