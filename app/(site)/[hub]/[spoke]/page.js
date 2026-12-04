import { notFound } from "next/navigation";
import HubView from "@/components/site/HubView";
import { HUBS } from "@/data/content/hubs";
import { placePhoto } from "@/data/content/photos";
import { firstSentence, hubItems, hubPage } from "@/lib/hub-data";
import { pageMetadata } from "@/lib/seo";
import { robotsFor } from "@/lib/site-plan";

export const dynamicParams = false;

export function generateStaticParams() {
  return HUBS.flatMap((hub) => hub.spokes.map((spoke) => ({ hub: hub.key, spoke: spoke.key })));
}

export async function generateMetadata({ params }) {
  const { hub, spoke } = await params;
  const page = hubPage(`/${hub}/${spoke}`);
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

export default async function SpokePage({ params, searchParams }) {
  const { hub, spoke } = await params;
  const page = hubPage(`/${hub}/${spoke}`);
  if (!page) notFound();
  const { items } = await hubItems(page);
  return <HubView page={page} items={items} searchParams={await searchParams} />;
}
