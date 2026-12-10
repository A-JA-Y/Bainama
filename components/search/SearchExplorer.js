"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { List, Map as MapIcon, Sparkles, X } from "lucide-react";
import PropertyMap from "@/components/map/PropertyMap";
import AskBar from "@/components/search/AskBar";
import SearchCard from "@/components/search/SearchCard";
import { formatInr, plural } from "@/lib/format";
import { BUDGET_OPTIONS, KINDS, filterChips, localUnderstand, rankItems, withoutFilter } from "@/lib/search";

const EXAMPLES = ["Noida mein 3 BHK, 3 crore tak", "Villa in Bengaluru", "Ready to move flats in Mumbai", "Golf course homes in Greater Noida"];
const NO_MANUAL = { deal: "", kind: "", city: "", budget: "", bhk: "" };
const TYPING_PAUSE_MS = 250;

/** What the filter bar is set to, as search filters. A chosen budget also implies buy or rent. */
function manualFilters(manual) {
  const filters = {};
  if (manual.deal) filters.deal = manual.deal;
  if (manual.kind) filters.kind = manual.kind;
  if (manual.city) filters.city = manual.city;
  if (manual.bhk) filters.bhk = Number(manual.bhk);
  if (manual.budget) {
    const [deal, amount] = manual.budget.split(":");
    filters.budget = Number(amount);
    if (!filters.deal) filters.deal = deal;
  }
  return filters;
}

/**
 * The search page: ask bar, filters, ranked results and a map that stay in step.
 *
 * `items` is the whole catalogue (small, so ranking happens here and filters feel instant).
 * A typed question is read on the device as you type; pressing Search sends it to
 * /api/search, where AI reads it properly. A filter you pick wins over what was typed.
 */
export default function SearchExplorer({ items, vocab, initial, aiEnabled = false }) {
  const [text, setText] = useState(initial.q);
  const [asked, setAsked] = useState(initial);
  const [removed, setRemoved] = useState([]);
  const [manual, setManual] = useState(NO_MANUAL);
  const [sort, setSort] = useState("best");
  const [view, setView] = useState("list");
  const [busy, setBusy] = useState(false);
  const [activeIds, setActiveIds] = useState([]);
  const typing = useRef(null);
  const request = useRef(0);

  const filters = useMemo(() => {
    const understood = removed.reduce(withoutFilter, asked.filters);
    return { ...understood, ...manualFilters(manual) };
  }, [asked.filters, removed, manual]);
  const chips = useMemo(() => filterChips(filters, vocab), [filters, vocab]);
  const ranking = useMemo(() => rankItems(items, filters, { hits: asked.hits, sort }), [items, filters, asked.hits, sort]);
  const pins = useMemo(
    () =>
      ranking.rows
        .filter((row) => row.item.lat !== null)
        .map(({ item }) => ({ id: item.id, lat: item.lat, lng: item.lng, pin: item.pin, title: item.title, href: item.href, priceLabel: item.priceLabel, where: item.where, placeLabel: item.placeLabel, city: item.city })),
    [ranking.rows],
  );

  const kindOptions = useMemo(() => KINDS.filter((kind) => items.some((item) => item.kinds.includes(kind.value))), [items]);
  const bhkOptions = useMemo(() => [...new Set(items.flatMap((item) => item.bhk))].sort((a, b) => a - b), [items]);
  const hasRent = useMemo(() => items.some((item) => item.deals.includes("rent") && item.inr), [items]);

  const readOnDevice = (question) => ({ q: question, filters: localUnderstand(question, vocab), hits: {}, engine: question.trim() ? "typing" : "none" });

  function onType(next) {
    setText(next);
    setRemoved([]);
    request.current += 1; // an AI answer still on its way is for an older question
    setBusy(false);
    clearTimeout(typing.current);
    typing.current = setTimeout(() => setAsked(readOnDevice(next)), TYPING_PAUSE_MS);
  }

  async function ask(question) {
    clearTimeout(typing.current);
    const q = question.trim();
    const mine = (request.current += 1);
    setRemoved([]);
    window.history.replaceState(null, "", q ? `/search?q=${encodeURIComponent(q)}` : "/search");
    if (!q) {
      setAsked(readOnDevice(""));
      return;
    }
    setBusy(true);
    let result = null;
    try {
      const response = await fetch("/api/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q }) });
      if (response.ok) result = await response.json();
    } catch {
      result = null;
    }
    if (mine !== request.current) return;
    setAsked(result?.filters ? result : { ...readOnDevice(q), engine: "basic" });
    setBusy(false);
  }

  function removeChip(key) {
    const field = key.startsWith("kw:") ? "" : key;
    // Clearing "buy or rent" also clears the budget, which is a buy or a rent budget.
    if (field === "deal") setManual((previous) => ({ ...previous, deal: "", budget: "" }));
    else if (field in NO_MANUAL) setManual((previous) => ({ ...previous, [field]: "" }));
    setRemoved((previous) => [...previous, key]);
  }

  function clearAll() {
    clearTimeout(typing.current);
    request.current += 1;
    setBusy(false);
    setText("");
    setManual(NO_MANUAL);
    setRemoved([]);
    setAsked(readOnDevice(""));
    window.history.replaceState(null, "", "/search");
  }

  const setFilter = (field) => (event) => {
    const { value } = event.target;
    setManual((previous) => ({ ...previous, [field]: value }));
    setRemoved((previous) => previous.filter((key) => key !== field && !(field === "budget" && key === "deal")));
  };
  const hoverCard = useCallback((id) => setActiveIds(id ? [id] : []), []);

  const matches = ranking.rows.length;
  const engineNote =
    asked.engine === "ai" ? "Understood by AI" : asked.engine === "typing" && aiEnabled && chips.length ? "Press Search for AI" : "";

  return (
    <>
      <section className="page-hero search-hero">
        <div className="container page-hero__inner">
          <h1>Search property, just ask</h1>
          <p className="page-hero__lede">Homes, offices, factories, warehouses and plots. Type or speak in English, Hindi or Hinglish.</p>
          <AskBar id="search-q" value={text} onChange={onType} onAsk={ask} busy={busy} examples={EXAMPLES} tone="dark" />
          <div className="understood" aria-live="polite">
            {chips.map((chip) => (
              <span key={chip.key} className="understood__chip">
                {chip.label}
                <button type="button" onClick={() => removeChip(chip.key)} aria-label={`Remove ${chip.label}`}>
                  <X size={14} aria-hidden="true" />
                </button>
              </span>
            ))}
            {engineNote ? (
              <span className="understood__engine">
                <Sparkles size={14} aria-hidden="true" /> {engineNote}
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <section className="section section--tight search-results" id="results">
        <div className="container">
          <div className="search-filters" role="group" aria-label="Filters">
            <div className="search-seg" role="group" aria-label="Buy or rent">
              {[
                ["", "Any"],
                ["buy", "Buy"],
                ["rent", "Rent"],
              ].map(([value, label]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={manual.deal === value}
                  onClick={() => {
                    setManual((previous) => ({ ...previous, deal: value, budget: previous.budget.startsWith(`${value}:`) || !value ? previous.budget : "" }));
                    setRemoved((previous) => previous.filter((key) => key !== "deal"));
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="search-select">
              <span className="visually-hidden">Property type</span>
              <select value={manual.kind} onChange={setFilter("kind")} className={manual.kind ? "is-set" : ""}>
                <option value="">Type</option>
                {kindOptions.map((kind) => (
                  <option key={kind.value} value={kind.value}>
                    {kind.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="search-select">
              <span className="visually-hidden">City</span>
              <select value={manual.city} onChange={setFilter("city")} className={manual.city ? "is-set" : ""}>
                <option value="">City</option>
                {vocab.cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </label>
            <label className="search-select">
              <span className="visually-hidden">Budget</span>
              <select value={manual.budget} onChange={setFilter("budget")} className={manual.budget ? "is-set" : ""}>
                <option value="">Budget</option>
                {hasRent ? (
                  <optgroup label="Rent per month">
                    {BUDGET_OPTIONS.rent.map((amount) => (
                      <option key={amount} value={`rent:${amount}`}>
                        Up to {formatInr(amount)} a month
                      </option>
                    ))}
                  </optgroup>
                ) : null}
                <optgroup label="Buy">
                  {BUDGET_OPTIONS.buy.map((amount) => (
                    <option key={amount} value={`buy:${amount}`}>
                      Up to {formatInr(amount)}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
            {bhkOptions.length ? (
              <label className="search-select">
                <span className="visually-hidden">Bedrooms</span>
                <select value={manual.bhk} onChange={setFilter("bhk")} className={manual.bhk ? "is-set" : ""}>
                  <option value="">Bedrooms</option>
                  {bhkOptions.map((bhk) => (
                    <option key={bhk} value={bhk}>
                      {bhk} BHK
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {chips.length || text ? (
              <button type="button" className="search-filters__reset" onClick={clearAll}>
                Clear all
              </button>
            ) : null}
          </div>

          <div className="search-bar">
            <h2 aria-live="polite">
              {!ranking.active ? plural(ranking.total, "property", "properties") : ranking.closest ? "No exact match" : plural(matches, "match", "matches")}
              <small>
                {!ranking.active
                  ? "New projects and verified listings on Bainama"
                  : ranking.closest
                    ? matches
                      ? "Closest below"
                      : "Try removing a filter"
                    : `${plural(chips.length, "thing")} understood`}
              </small>
            </h2>
            <label className="search-sort">
              <span>Sort</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="best">Best match</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </label>
            <div className="search-view" role="group" aria-label="View">
              <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>
                <List size={16} aria-hidden="true" /> List
              </button>
              <button type="button" aria-pressed={view === "map"} onClick={() => setView("map")}>
                <MapIcon size={16} aria-hidden="true" /> Map
              </button>
            </div>
          </div>

          <div className={`search-split search-split--${view}`}>
            <div className="search-split__list">
              {ranking.closest && matches ? <p className="search-note">Nothing matches everything yet. These are the closest.</p> : null}
              {matches ? (
                <div className="search-grid">
                  {ranking.rows.map((row, index) => (
                    <SearchCard key={row.item.id} item={row.item} why={ranking.active ? row.why : []} active={activeIds.includes(row.item.id)} eager={index < 2} onHover={hoverCard} />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <h3>Nothing like that on Bainama yet</h3>
                  <p>Remove a filter or ask in a different way. Or tell us what you need and an advisor will look for it.</p>
                  <div className="chip-row" style={{ justifyContent: "center", marginTop: 16 }}>
                    <button type="button" className="btn btn--outline" onClick={clearAll}>
                      Show everything
                    </button>
                    <Link className="btn btn--gold" href="/contact">
                      Talk to an advisor
                    </Link>
                  </div>
                </div>
              )}
            </div>
            <div className="search-split__map">
              <div className="search-map">
                <PropertyMap pins={pins} activeIds={activeIds} onHover={setActiveIds} />
                <p className="search-map__note">Pins show the locality, not the exact plot.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
