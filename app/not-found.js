import Link from "next/link";
import EnquiryPopup from "@/components/site/EnquiryPopup";
import Logo from "@/components/site/Logo";

export const metadata = { title: "Page not found" };

/** Global 404 for URLs that match no route (pages inside the site use app/(site)/not-found.js). */
export default function NotFound() {
  return (
    <main className="not-found">
      <div className="container">
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 32 }}>
          <Logo />
        </div>
        <h1>We could not find that page</h1>
        <p>The page may have moved, or the property may no longer be available.</p>
        <div className="chip-row" style={{ justifyContent: "center" }}>
          <Link className="btn btn--gold" href="/">
            Go to the home page
          </Link>
          <Link className="btn btn--outline" href="/projects">
            Browse projects
          </Link>
        </div>
      </div>
      <EnquiryPopup />
    </main>
  );
}
