import Link from "next/link";
import Img from "@/components/site/Img";
import PageHero from "@/components/site/PageHero";
import { developersFrom } from "@/lib/catalog";
import { plural } from "@/lib/format";
import { getProjects } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";

const TITLE = "Developers on Bainama";
const DESCRIPTION = "The developers behind the projects listed on Bainama, with each one's projects, cities and track record as they publish it.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/developers" });

/** "Kolte Patil" -> "KP": a monogram stands in for a missing logo, so the name is not printed twice. */
function initials(name) {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export default async function DevelopersPage() {
  const developers = developersFrom(await getProjects());
  return (
    <>
      <PageHero
        crumbs={[
          { name: "Projects", path: "/projects" },
          { name: "Developers", path: "/developers" },
        ]}
        title={TITLE}
        lede={`${plural(developers.length, "developer")} with projects listed on Bainama. Open a developer to see their projects, cities and the track record they publish.`}
      />
      <section className="section section--tight">
        <div className="container dev-grid">
          {developers.map((developer) => (
            <Link key={developer.slug} className="dev-card" href={`/developers/${developer.slug}`}>
              <span className="dev-card__logo">
                {developer.logo ? (
                  <Img src={developer.logo} alt="" width={160} height={64} quality={75} />
                ) : (
                  <span className="dev-card__mono" aria-hidden="true">
                    {initials(developer.name)}
                  </span>
                )}
              </span>
              <span className="dev-card__name">{developer.name}</span>
              <span className="dev-card__meta">
                {plural(developer.projects.length, "project")} · {developer.cities.join(", ")}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
