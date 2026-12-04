import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Img from "@/components/site/Img";
import PageHero from "@/components/site/PageHero";
import { GUIDES } from "@/data/content/guides";
import { placePhoto } from "@/data/content/photos";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

const TITLE = "Real estate in Noida: property guides";
const DESCRIPTION =
  "Plain-English guides to buying property in Noida, Greater Noida and on the Yamuna Expressway: YEIDA plot schemes, Jewar airport, UP RERA checks, leasehold land and transfer charges, each linked to the official source.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/guides" });

export default function GuidesPage() {
  return (
    <>
      <PageHero
        crumbs={[{ name: "Guides", path: "/guides" }]}
        title={TITLE}
        lede="Each guide gives the answer first, links the official source, and is updated only when the facts change."
        photo={placePhoto("noida-skyline-night")}
      />
      <section className="section section--tight">
        <div className="container area-grid">
          {GUIDES.map((guide) => {
            const photo = placePhoto(guide.photo);
            return (
              <article key={guide.slug} className="area-card">
                {photo ? (
                  <div className="area-card__media">
                    <Img src={photo.src} alt="" fill sizes="(max-width: 640px) 90vw, 380px" quality={60} />
                  </div>
                ) : null}
                <div className="area-card__body">
                  <h2 className="area-card__title">
                    <Link href={`/guides/${guide.slug}`} className="area-card__link">
                      {guide.title}
                    </Link>
                  </h2>
                  <p>{guide.answer.split(/(?<=\.)\s/)[0]}</p>
                  <span className="tile__foot">
                    Updated {formatDate(guide.updated)} <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
