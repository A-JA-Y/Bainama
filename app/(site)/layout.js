import CompareBar from "@/components/compare/CompareBar";
import AskPill from "@/components/site/AskPill";
import EnquiryPopup from "@/components/site/EnquiryPopup";
import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import JsonLd from "@/components/site/JsonLd";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import { getProjects } from "@/lib/projects";
import { organizationJsonLd } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

// Admin saves refresh pages at once (revalidatePath). This is a safety net: pages
// prerendered at build time, or by another process, catch up within 10 minutes.
export const revalidate = 600;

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
      <CompareBar />
      <AskPill />
      <EnquiryPopup />
      {settings.whatsapp ? <WhatsAppButton number={settings.whatsapp} /> : null}
      <JsonLd data={organizationJsonLd(settings)} />
    </>
  );
}
