import SearchExplorer from "@/components/search/SearchExplorer";
import { aiSearchEnabled, interpretQuery } from "@/lib/ai-search";
import { clientIp } from "@/lib/auth";
import { getSearchIndex } from "@/lib/search-index";
import { pageMetadata } from "@/lib/seo";

const TITLE = "Search property in Noida and Greater Noida";
const DESCRIPTION =
  "Ask for what you need in English, Hindi or Hinglish: flats, villas, offices, factories, warehouses and plots, with results on a map.";

// Search results are for people, not for search engines: each question makes a new page.
export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/search", robots: { index: false, follow: true } });

export default async function SearchPage({ searchParams }) {
  const { q } = await searchParams;
  const [index, understood] = await Promise.all([getSearchIndex(), interpretQuery(q, { ip: await clientIp() })]);
  // Keyed by the question, so following a link to another search starts afresh.
  return <SearchExplorer key={understood.q} items={index.items} vocab={index.vocab} initial={understood} aiEnabled={aiSearchEnabled()} />;
}
