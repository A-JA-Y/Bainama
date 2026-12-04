import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import JsonLd from "@/components/site/JsonLd";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import { getProjects } from "@/lib/projects";
import { organizationJsonLd } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export default async function SiteLayout({ children }) {
  const [settings, projects] = await Promise.all([getSettings(), getProjects()]);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header settings={settings} projects={projects} />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      {settings.whatsapp ? <WhatsAppButton number={settings.whatsapp} /> : null}
      <JsonLd data={organizationJsonLd(settings)} />
    </>
  );
}
