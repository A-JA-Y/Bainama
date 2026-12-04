import Marketplace from "@/components/Marketplace";
import { getProperties } from "@/lib/properties";

export const dynamic = "force-dynamic";

export default async function Home() {
  const properties = await getProperties();
  return <Marketplace properties={properties} />;
}
