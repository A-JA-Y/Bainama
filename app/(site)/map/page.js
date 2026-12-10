import Link from "next/link";
import { Search } from "lucide-react";
import PropertyMap from "@/components/map/PropertyMap";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import { plural } from "@/lib/format";
import { getSearchIndex } from "@/lib/search-index";
import { pageMetadata } from "@/lib/seo";

const TITLE = "Map view: every property on the map";
const DESCRIPTION = "All projects and verified listings on Bainama on one map, with prices on the pins. Zoom into a city or sector and select a pin to open the property.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/map" });
export const revalidate = 600;

export default async function MapViewPage() {
  const { items } = await getSearchIndex();
  const mapped = items.filter((item) => item.lat !== null);
  const pins = mapped.map(({ id, href, title, pin, priceLabel, where, placeLabel, city, lat, lng }) => ({ id, href, title, pin, priceLabel, where, placeLabel, city, lat, lng }));

  // The same properties as a list, city by city: for anyone who cannot use the map.
  const cities = new Map();
  for (const item of items) {
    const city = item.city || "Other places";
    if (!cities.has(city)) cities.set(city, []);
    cities.get(city).push(item);
  }
  const groups = [...cities].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));

  return (
    <>
      <section className="map-page">
        <div className="container">
          <Breadcrumbs items={[{ name: "Map view", path: "/map" }]} />
          <div className="map-page__head">
            <div>
              <h1>Map view</h1>
              <p className="muted">
                {plural(mapped.length, "property", "properties")} in {plural(groups.length, "city", "cities")}. Zoom in, then select a pin for the price and a link to the property.
              </p>
            </div>
            <Link className="btn btn--outline" href="/search">
              <Search size={17} aria-hidden="true" /> Search with filters
            </Link>
          </div>
          {pins.length ? (
            <>
              <PropertyMap pins={pins} wheelZoom className="map-box--full" label="Map of every property on Bainama" />
              <p className="map-note">
                Pins show the locality, not the exact plot. A dark pin holds several properties: select it to zoom in. <a href="#map-list">See them as a list</a>.
              </p>
            </>
          ) : (
            <p className="empty-state">No property has a map position yet.</p>
          )}
        </div>
      </section>

      <section className="section section--tight section--soft" id="map-list">
        <div className="container">
          <h2>Everything on the map, by city</h2>
          <div className="map-list">
            {groups.map(([city, list]) => (
              <div key={city} className="map-list__city">
                <h3>
                  {city} <small>{list.length}</small>
                </h3>
                <ul>
                  {list.map((item) => (
                    <li key={item.id}>
                      <Link href={item.href}>{item.title}</Link>
                      <span>{item.priceLabel}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
