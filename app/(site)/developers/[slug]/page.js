import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Img from "@/components/site/Img";
import PageHero from "@/components/site/PageHero";
import ProjectCard from "@/components/site/ProjectCard";
import { developersFrom } from "@/lib/catalog";
import { joinWithAnd, keepUnits, plural } from "@/lib/format";
import { getProjects } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  return developersFrom(await getProjects()).map((developer) => ({ slug: developer.slug }));
}

async function getDeveloper(slug) {
  return developersFrom(await getProjects()).find((developer) => developer.slug === slug) || null;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const developer = await getDeveloper(slug);
  if (!developer) return {};
  const cities = developer.cities.join(", ");
  return pageMetadata({
    title: `${developer.name} projects: ${cities}`,
    description: `${plural(developer.projects.length, "project")} by ${developer.name} on Bainama (${cities}), with published prices, RERA status and possession dates.`,
    path: `/developers/${developer.slug}`,
    image: developer.projects[0]?.images?.hero,
  });
}

export default async function DeveloperPage({ params }) {
  const { slug } = await params;
  const developer = await getDeveloper(slug);
  if (!developer) notFound();
  const stats = developer.projects.find((project) => project.developer?.stats?.length)?.developer.stats || [];
  // City headings only where a city has two or more projects; single projects share one "other cities" grid.
  const cityGroups = developer.cities.map((city) => ({ city, projects: developer.projects.filter((project) => project.city === city) }));
  const multi = cityGroups.filter((group) => group.projects.length > 1);
  const singles = cityGroups.filter((group) => group.projects.length === 1).flatMap((group) => group.projects);
  const byCity = !multi.length
    ? [{ title: `${developer.name} projects on Bainama`, projects: developer.projects }]
    : [
        ...multi.map((group) => ({ title: `${developer.name} in ${group.city}`, projects: group.projects })),
        ...(singles.length ? [{ title: multi.length ? "In other cities" : `${developer.name} projects`, projects: singles }] : []),
      ];

  return (
    <>
      <PageHero
        crumbs={[
          { name: "Projects", path: "/projects" },
          { name: "Developers", path: "/developers" },
          { name: developer.name, path: `/developers/${developer.slug}` },
        ]}
        title={`${developer.name} projects`}
        lede={`${plural(developer.projects.length, "project")} on Bainama in ${joinWithAnd(developer.cities)}.`}
      />
      <section className="section section--tight">
        <div className="container">
          <div className="dev-profile">
            <div className="dev-profile__logo">
              {developer.logo ? <Img src={developer.logo} alt={`${developer.name} logo`} width={220} height={90} quality={75} /> : <strong>{developer.name}</strong>}
            </div>
            <div>
              {stats.length ? (
                <div className="stat-row">
                  {stats.map((stat) => (
                    <div key={stat.label} className="stat">
                      <strong>{keepUnits(stat.value)}</strong>
                      <span>{stat.label}</span>
                    </div>
                  ))}
                </div>
              ) : null}
              {developer.about ? <p className="dev-profile__about">{developer.about}</p> : null}
              {stats.length || developer.about ? <p className="small muted">As published by the developer.</p> : null}
            </div>
          </div>

          {byCity.map((group) => (
            <div key={group.title} className="dev-city">
              <h2>{group.title}</h2>
              <div className="project-grid">
                {group.projects.map((project) => (
                  <ProjectCard key={project.slug} project={project} />
                ))}
              </div>
            </div>
          ))}

          <p style={{ marginTop: 28 }}>
            <Link className="text-link" href="/developers">
              All developers <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
