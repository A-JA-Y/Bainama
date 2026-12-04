import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Img from "@/components/site/Img";
import PageHero from "@/components/site/PageHero";
import { AREAS } from "@/data/content/areas";
import { placePhoto } from "@/data/content/photos";
import { getLiveListings } from "@/lib/listings";
import { getProjects } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";
import { areaItems } from "@/lib/site-plan";

const TITLE = "Property in Noida and Greater Noida, area by area";
const DESCRIPTION =
  "Guides to the sectors and industrial areas of Noida and Greater Noida: what each area is, how to reach it, who governs the land, and the live listings and projects Bainama has there.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/areas", image: placePhoto("greater-noida-panorama").src });

export default async function AreasPage() {
  const [projects, listings] = await Promise.all([getProjects(), getLiveListings()]);
  const cities = ["Noida", "Greater Noida"].map((city) => ({
    city,
    areas: AREAS.filter((area) => area.city === city).map((area) => {
      const items = areaItems(area.slug, { projects, listings });
      return { ...area, count: items.projects.length + items.listings.length };
    }),
  }));

  return (
    <>
      <PageHero
        crumbs={[{ name: "Areas", path: "/areas" }]}
        title={TITLE}
        lede="One page per area, written from what we know on the ground: what the area is, how to get there, which authority leases the land, and what we currently have there."
        photo={placePhoto("greater-noida-panorama")}
      />
      {cities.map((group) => (
        <section key={group.city} className="section section--tight">
          <div className="container">
            <h2 style={{ marginBottom: 18 }}>{group.city}</h2>
            <div className="area-grid">
              {group.areas.map((area) => {
                const photo = placePhoto(area.photo);
                return (
                  <article key={area.slug} className="area-card">
                    {photo ? (
                      <div className="area-card__media">
                        <Img src={photo.src} alt="" fill sizes="(max-width: 640px) 90vw, 380px" quality={60} />
                      </div>
                    ) : null}
                    <div className="area-card__body">
                      <h3>
                        <Link href={`/areas/${area.slug}`} className="area-card__link">
                          {area.name}
                        </Link>
                      </h3>
                      <p>{area.summary}</p>
                      <span className="tile__foot">
                        {area.count ? `${area.count} on Bainama` : "Area guide"} <ArrowRight size={16} aria-hidden="true" />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
