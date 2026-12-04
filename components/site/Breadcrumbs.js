import Link from "next/link";
import JsonLd from "@/components/site/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

/** items: [{ name, path }] starting after Home; the last item is the current page. */
export default function Breadcrumbs({ items, light = false }) {
  const all = [{ name: "Home", path: "/" }, ...items];
  return (
    <nav aria-label="Breadcrumb">
      <ol className={`breadcrumbs${light ? " breadcrumbs--light" : ""}`}>
        {all.map((item, index) => {
          const last = index === all.length - 1;
          return (
            <li key={`${item.name}-${index}`}>
              {last || !item.path ? (
                <span aria-current={last ? "page" : undefined}>{item.name}</span>
              ) : (
                <Link href={item.path}>{item.name}</Link>
              )}
            </li>
          );
        })}
      </ol>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </nav>
  );
}
