import { notFound } from "next/navigation";
import HubView from "@/components/site/HubView";
import { HUBS } from "@/data/content/hubs";
import { placePhoto } from "@/data/content/photos";
import { firstSentence, hubItems, hubPage } from "@/lib/hub-data";
import { pageMetadata } from "@/lib/seo";
import { robotsFor } from "@/lib/site-plan";

// Only the hubs in the site plan exist; any other top-level path is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return HUBS.map((hub) => ({ hub: hub.key }));
}

export async function generateMetadata({ params }) {
  const { hub } = await params;
  const page = hubPage(`/${hub}`);
  if (!page) return {};
  const { gate } = await hubItems(page);
  return pageMetadata({
    title: page.title,
    description: firstSentence(page.intro),
    path: page.path,
    image: placePhoto(page.photo)?.src,
    robots: robotsFor(gate.met),
  });
}

export default async function HubPage({ params, searchParams }) {
  const { hub } = await params;
  const page = hubPage(`/${hub}`);
  if (!page) notFound();
  const { items } = await hubItems(page);
  return <HubView page={page} items={items} searchParams={await searchParams} />;
}
