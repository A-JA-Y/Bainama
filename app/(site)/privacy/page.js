import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

const TITLE = "Privacy policy";
const UPDATED = "2026-12-04";

export const metadata = pageMetadata({
  title: TITLE,
  description: "What Bainama collects when you send an enquiry, why, who sees it, how long we keep it and how to ask us to delete it.",
  path: "/privacy",
});

export default async function PrivacyPage() {
  const settings = await getSettings();
  const contact = settings.email ? (
    <a href={`mailto:${settings.email}`}>{settings.email}</a>
  ) : (
    <Link href="/contact">our contact page</Link>
  );
  return (
    <>
      <PageHero crumbs={[{ name: "Privacy policy", path: "/privacy" }]} title={TITLE} meta={[{ text: `Updated ${formatDate(UPDATED)}` }]} />
      <section className="section section--tight">
        <div className="container" style={{ maxWidth: 860 }}>
          <div className="prose">
            <h2 style={{ marginTop: 0 }}>What we collect</h2>
            <p>
              When you send an enquiry, request a call back or list a property, we collect what you type into the form: your name, phone number,
              email address if you give one, your message and any property details. We also record which page you sent the form from and when, so
              that we know what you asked about.
            </p>
            <p>
              We do not use advertising or analytics trackers on this site, and visitors are not given cookies. Your shortlist is saved only in
              your own browser. Staff who sign in to manage the site receive a session cookie for that purpose only.
            </p>

            <h2>Why we use it</h2>
            <ul>
              <li>To call, message or email you about your enquiry, with your consent, which you give by ticking the box on the form.</li>
              <li>To arrange site visits and send you the brochures, price sheets or listing details you asked for.</li>
              <li>To keep a record of our conversations so that the same advisor can help you later.</li>
            </ul>
            <p>We do not sell your details or share them for anyone else&apos;s marketing.</p>

            <h2>Who sees it</h2>
            <p>
              Bainama&apos;s team. When you ask about a specific project or property, we may share your name and number with that developer or
              owner only to arrange your visit or booking, and we will tell you before we do.
            </p>

            <h2>Other services on our pages</h2>
            <p>
              Some pages show a Google Maps map; Google receives your IP address when the map loads and its own privacy policy applies. Other
              maps load their map images from Esri, which receives your IP address in the same way. When you use the search box, the words you
              type or speak are sent to Groq, an AI service, so that it can work out what you are looking for; we send only the question, not
              your name, IP address or contact details, so please do not put personal details in a search. Speaking a search uses your
              browser&apos;s own speech recognition, which may send the audio to your browser&apos;s maker. Links to WhatsApp open WhatsApp, which
              is governed by its own terms.
            </p>

            <h2>How long we keep it</h2>
            <p>
              We keep enquiries while we are helping you and for as long as the law requires us to keep records of transactions. You can ask us to
              delete your details at any time, and we will unless the law requires us to keep them.
            </p>

            <h2>Your rights</h2>
            <p>
              Under India&apos;s Digital Personal Data Protection Act, 2023 you can ask us what personal data we hold about you, ask us to correct or
              erase it, withdraw your consent to being contacted, and raise a grievance. Write to us at {contact}.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
