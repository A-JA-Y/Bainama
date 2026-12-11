import SearchExplorer from "@/components/search/SearchExplorer";
import { aiSearchEnabled, interpretQuery } from "@/lib/ai-search";
import { clientIp } from "@/lib/auth";
import { cityBySlug } from "@/lib/catalog";
import { getSearchIndex } from "@/lib/search-index";
import { pageMetadata } from "@/lib/seo";

const TITLE = "Search property in Noida and Greater Noida";
const DESCRIPTION =
  "Ask for what you need in English, Hindi or Hinglish: flats, villas, offices, factories, warehouses and plots, with results on a map.";

// Search results are for people, not for search engines: each question makes a new page.
export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/search", robots: { index: false, follow: true } });

// The home page search sends the city as a field of its own. It is folded into the
// question here, on the server, so the form works the same without JavaScript.
function withCity(q, city) {
  const name = typeof city === "string" ? cityBySlug(city)?.name : null;
  if (!name) return q;
  const question = typeof q === "string" ? q.trim() : "";
  if (!question) return name;
  return question.toLowerCase().includes(name.toLowerCase()) ? question : `${question} in ${name}`;
}

export default async function SearchPage({ searchParams }) {
  const { q, city } = await searchParams;
  const [index, understood] = await Promise.all([getSearchIndex(), interpretQuery(withCity(q, city), { ip: await clientIp() })]);
  // Keyed by the question, so following a link to another search starts afresh.
  return <SearchExplorer key={understood.q} items={index.items} vocab={index.vocab} initial={understood} aiEnabled={aiSearchEnabled()} />;
}
