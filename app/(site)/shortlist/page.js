import PageHero from "@/components/site/PageHero";
import ShortlistView from "@/components/site/ShortlistView";

export const metadata = {
  title: "Your shortlist",
  description: "Projects you saved on Bainama.",
  alternates: { canonical: "/shortlist" },
  robots: { index: false, follow: true },
};

export default function ShortlistPage() {
  return (
    <>
      <PageHero crumbs={[{ name: "Your shortlist", path: "/shortlist" }]} title="Your shortlist" lede="Projects you saved with the heart button, kept in this browser." />
      <section className="section section--tight">
        <div className="container">
          <ShortlistView />
        </div>
      </section>
    </>
  );
}
