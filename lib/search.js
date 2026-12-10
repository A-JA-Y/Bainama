// Property search: the shared vocabulary, the on-device query reader, and the scoring
// that ranks results. Pure functions, safe to import on the server and in the browser.
//
// A search is a set of filters, e.g. { kind: "apartment", city: "Noida", bhk: 3, budget: 30000000 }.
// They come from three places that all end up here:
//   1. the AI reader (lib/ai-search.js, Groq) for the question someone typed or spoke,
//   2. `localUnderstand` below: instant, on the device, and the fallback when AI is off,
//   3. the filter bar on the search page.
import { PROJECT_STATUSES } from "@/lib/catalog";
import { formatInr } from "@/lib/format";

export const MAX_QUERY_LENGTH = 200;
export const MAX_KEYWORDS = 4;

export const KINDS = [
  { value: "home", label: "Home (any)", chip: "Home" },
  { value: "apartment", label: "Apartment", chip: "Apartment" },
  { value: "villa", label: "Villa", chip: "Villa" },
  { value: "plot", label: "Plot", chip: "Plot" },
  { value: "office", label: "Office", chip: "Office" },
  { value: "shop", label: "Shop or showroom", chip: "Shop" },
  { value: "factory", label: "Factory", chip: "Factory" },
  { value: "warehouse", label: "Warehouse", chip: "Warehouse" },
];
export const DEALS = [
  { value: "buy", label: "Buy", chip: "For sale" },
  { value: "rent", label: "Rent", chip: "On rent" },
  { value: "preleased", label: "Pre-leased", chip: "Pre-leased" },
];
export const BUDGET_OPTIONS = {
  rent: [50000, 100000, 200000, 500000, 1000000, 2500000],
  buy: [5000000, 10000000, 20000000, 30000000, 50000000, 100000000, 250000000, 500000000],
};

const KIND_VALUES = KINDS.map((item) => item.value);
const DEAL_VALUES = DEALS.map((item) => item.value);

/** Lower-case, punctuation to spaces, thousands separators removed. Keeps Devanagari and decimals. */
export function norm(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/(\d),(?=\d)/g, "$1")
    .replace(/[,;:!?()[\]{}"'`|/\\_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const has = (haystack, needle) => Boolean(needle) && ` ${haystack} `.includes(` ${needle} `);

// ---------- reading a question on the device (English, Hindi, Hinglish) ----------

// Order matters: the first pattern that matches wins, so "3 BHK villa" is a villa.
const KIND_PATTERNS = [
  ["factory", /\b(factor(y|ies)|industrial|sheds?|karkhana)\b|फैक्ट्री|कारखान/],
  ["warehouse", /\b(ware ?houses?|godowns?|godaam|godam)\b|गोदाम|वेयरहाउस/],
  ["office", /\b(offices?|ofis|daftar|co ?working)\b|ऑफिस|दफ्तर/],
  ["shop", /\b(shops?|dukaan|dukan|showrooms?|retail)\b|दुकान|शोरूम/],
  ["plot", /\b(plots?|zameen|jameen|land)\b|प्लॉट|ज़मीन|जमीन/],
  ["villa", /\b(villas?|kothi|bungalows?)\b|विला|कोठी|बंगला/],
  ["apartment", /\b(flats?|apartments?|condos?|condominiums?|penthouses?)\b|फ्लैट|अपार्टमेंट/],
  ["home", /\b(homes?|houses?|ghar|makaan|makan|residential)\b|घर|मकान/],
];
const DEAL_PATTERNS = [
  ["preleased", /\bpre ?leased\b|प्री/],
  ["rent", /\b(rent|rental|rented|kiraya|kiraye|kiraaye|lease)\b|किराय/],
  ["buy", /\b(buy|buying|sale|kharid\w*|purchase)\b|खरीद|बिक्री/],
];
const STATUS_PATTERNS = [
  ["Ready to Move", /\bready( to move| possession)?\b|\brtm\b|तैयार/],
  ["Under Construction", /\bunder construction\b/],
  ["New Launch", /\bnew launch(es)?\b|\bnewly launched\b/],
  ["Pre-Launch", /\bpre ?launch\b|\bupcoming\b/],
];
const CITY_ALIASES = {
  bangalore: "Bengaluru",
  bombay: "Mumbai",
  calcutta: "Kolkata",
  "new bombay": "Navi Mumbai",
  "gr noida": "Greater Noida",
  "noida extension": "Greater Noida West",
  "noida ext": "Greater Noida West",
  jewar: "Yamuna Expressway",
  "ग्रेटर नोएडा वेस्ट": "Greater Noida West",
  "ग्रेटर नोएडा": "Greater Noida",
  "नोएडा": "Noida",
  "यमुना एक्सप्रेसवे": "Yamuna Expressway",
  "मुंबई": "Mumbai",
  "पुणे": "Pune",
  "बेंगलुरु": "Bengaluru",
  "बैंगलोर": "Bengaluru",
  "हैदराबाद": "Hyderabad",
  "कोलकाता": "Kolkata",
  "शिमला": "Shimla",
  "देहरादून": "Dehradun",
};
const SIZE_PATTERN = /(\d[\d.]*)\s*(sq\.?\s*m(?:t|tr|trs|eter|eters|etre|etres)?\b|sqm\b|m2\b|m²|sq\.?\s*f(?:t|eet)\b|sqft\b|square f(?:ee|oo)t\b|sq\.?\s*y(?:d|ds|ards?)\b|gaj\b|acres?\b)/;
const MONEY_PATTERN = /(\d[\d.]*)\s*(lakhs?|lacs?|l|crores?|cr|k|thousand|hazaar|hazar|करोड़|लाख|हज़ार|हजार)(?=\s|$)/;
const MIN_BEFORE = /(above|over|more than|minimum|min|atleast|at least|from)\s*$/;
const MIN_AFTER = /^\s*(se zyada|se jyada|se upar|and above|or more|plus|\+|से ज़्यादा|से ज्यादा|से ऊपर)/;
const DEVELOPER_SUFFIXES = /\b(group|properties|property|developers?|builders?|limited|ltd|pvt|private|realty|estates?|homes|housing|infra|infrastructure|constructions?|india|enterprises|projects)\b/g;

/** The short name people actually type for a developer: "Godrej Properties" -> "godrej". */
function developerKeys(name) {
  const full = norm(name);
  const short = full.replace(DEVELOPER_SUFFIXES, " ").replace(/\s+/g, " ").trim();
  return [...new Set([full, short])].filter((key) => key.length >= 3);
}

function money(match) {
  const amount = parseFloat(match[1]);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const unit = match[2];
  const scale = /^(cr|crore)|करोड़/.test(unit) ? 1e7 : /^(l|lakh|lac)|लाख/.test(unit) ? 1e5 : 1e3;
  return Math.round(amount * scale);
}

/**
 * Read filters out of a question without any network call.
 * `vocab`: { cities: [name], developers: [{ name, slug }], places: [name] } from the live catalogue.
 */
export function localUnderstand(query, vocab = {}) {
  const text = norm(String(query ?? "").slice(0, MAX_QUERY_LENGTH));
  const filters = {};
  if (!text) return filters;

  const kind = KIND_PATTERNS.find(([, pattern]) => pattern.test(text));
  if (kind) filters.kind = kind[0];
  const deal = DEAL_PATTERNS.find(([, pattern]) => pattern.test(text));
  if (deal) filters.deal = deal[0];
  const status = STATUS_PATTERNS.find(([, pattern]) => pattern.test(text));
  if (status) filters.status = status[0];

  const bhk = text.match(/(\d+)(?:\.5)?\s*(?:bhk|bedrooms?|bed\b|बीएचके)/);
  if (bhk) filters.bhk = Number(bhk[1]);

  // City: the longest name wins, so "greater noida west" is not read as "noida".
  const cities = vocab.cities || [];
  const cityNames = [
    ...cities.map((name) => [norm(name), name]),
    ...Object.entries(CITY_ALIASES).filter(([, name]) => cities.includes(name)),
  ].sort((a, b) => b[0].length - a[0].length);
  const city = cityNames.find(([key]) => (/[a-z]/.test(key) ? has(text, key) : text.includes(key)));
  if (city) filters.city = city[1];

  const sector = text.match(/(?:^|\s)(?:sector|sec|सेक्टर)\s*(\d{1,3}\s?[a-z]?)(?=\s|$)/);
  if (sector) {
    filters.area = `Sector ${sector[1].replace(/\s/g, "").toUpperCase()}`;
  } else {
    const place = [...(vocab.places || [])]
      .sort((a, b) => b.length - a.length)
      .find((name) => name !== filters.city && has(text, norm(name)));
    if (place) filters.area = place;
  }

  const developer = (vocab.developers || []).find((item) => developerKeys(item.name).some((key) => has(text, key)));
  if (developer) filters.developer = developer.slug;

  const size = text.match(SIZE_PATTERN);
  if (size) {
    const amount = parseFloat(size[1]);
    const unit = size[2];
    const factor = /f/.test(unit) ? 0.092903 : /y|gaj/.test(unit) ? 0.836127 : /acre/.test(unit) ? 4046.86 : 1;
    if (amount > 0) filters.size = Math.round(amount * factor);
  }

  const price = text.match(MONEY_PATTERN);
  if (price) {
    const amount = money(price);
    const before = text.slice(0, price.index);
    const after = text.slice(price.index + price[0].length);
    if (amount) filters[MIN_BEFORE.test(before) || MIN_AFTER.test(after) ? "budgetMin" : "budget"] = amount;
  }
  return filters;
}

const STOP_WORDS = new Set(
  (
    "a an the and or of in on at to for from with without near nearby by is are be me my i we you it this that any some all " +
    "want need looking look show find search get give please property properties project projects place places space option options " +
    "good best nice cheap affordable budget price prices cost rate under below upto up within above over than more less around about " +
    "new old big small large size area city sector sec side facing view also only just very " +
    "mein me main ka ki ke ko se tak hai hain ho chahiye chahie dikhao dikhaiye batao wala wali wale aur ya par pe liye paas pass kam zyada jyada upar neeche andar " +
    "koi kuch kya kaun kahan kaha kitna kitne mujhe mujhko hume humko hamein ek do teen beech bich bhi sirf accha achha sasta saste mehnga wahan yahan " +
    "bhk bedroom bedrooms bed sq sqft sqm ft feet m2 yd yards gaj acre acres lakh lakhs lac lacs crore crores cr thousand hazaar hazar month monthly per onwards"
  ).split(" "),
);

/**
 * Words in a question that no filter accounted for: candidates for a text match
 * ("golf", "metro", "lake"). The caller keeps only those that occur in the catalogue.
 */
export function residualTerms(query, filters = {}, vocab = {}) {
  const text = norm(String(query ?? "").slice(0, MAX_QUERY_LENGTH));
  const used = new Set();
  const markUsed = (value) => norm(value).split(" ").forEach((word) => used.add(word));
  if (filters.city) {
    markUsed(filters.city);
    Object.entries(CITY_ALIASES).forEach(([alias, name]) => name === filters.city && markUsed(alias));
  }
  if (filters.area) markUsed(filters.area);
  (vocab.cities || []).forEach(markUsed);
  const developer = (vocab.developers || []).find((item) => item.slug === filters.developer);
  if (developer) markUsed(developer.name);
  const patterns = [...KIND_PATTERNS, ...DEAL_PATTERNS, ...STATUS_PATTERNS].map(([, pattern]) => pattern);
  const terms = text
    .split(" ")
    .filter((word) => /^[a-z][a-z0-9]{2,29}$/.test(word))
    .filter((word) => !STOP_WORDS.has(word) && !used.has(word) && !patterns.some((pattern) => pattern.test(word)))
    .filter((word) => !/^(ready|move|possession|launch|launched|construction|pre|leased)$/.test(word));
  return [...new Set(terms)].slice(0, 6);
}

// ---------- cleaning filters that came from outside (the AI, a URL, a request body) ----------

const positive = (value, max) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 && number <= max ? Math.round(number) : null;
};
const sameText = (a, b) => norm(a) === norm(b);
const GENERIC_KEYWORDS = new Set([...STOP_WORDS, "home", "homes", "house", "flat", "flats", "apartment", "apartments", "real estate", "india", "sale", "rent", "buy"]);

/**
 * Keep only fields we understand, with values from the live vocabulary.
 * Accepts the AI's field names (budget_max, size_min_sqm ...) as well as our own.
 */
export function sanitizeFilters(raw, vocab = {}) {
  const input = raw && typeof raw === "object" ? raw : {};
  const filters = {};
  const cities = vocab.cities || [];
  const developers = vocab.developers || [];

  if (KIND_VALUES.includes(input.kind)) filters.kind = input.kind;
  if (DEAL_VALUES.includes(input.deal)) filters.deal = input.deal;

  let area = typeof input.area === "string" ? input.area.replace(/[^\p{L}\p{N} .&'-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60) : "";
  const asCity = (value) => cities.find((name) => sameText(name, value)) || cities.find((name) => name === CITY_ALIASES[norm(value)]) || "";
  let city = typeof input.city === "string" ? asCity(input.city) : "";
  // A city we have nothing in ("Delhi") still has to count against the results.
  if (!city && !area && typeof input.city === "string") area = input.city.replace(/[^\p{L}\p{N} .&'-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  // A city given as the area ("area": "Noida") is a city.
  const areaAsCity = area ? asCity(area) : "";
  if (areaAsCity) {
    city = city || areaAsCity;
    area = "";
  }
  if (city) filters.city = city;
  if (area && /[\p{L}\p{N}]{2}/u.test(area)) {
    const sector = area.match(/^(?:sector|sec)[\s-]*(\d{1,3})\s*([a-z])?$/i);
    filters.area = sector ? `Sector ${sector[1]}${(sector[2] || "").toUpperCase()}` : area;
  }

  const bhk = positive(input.bhk, 10);
  if (bhk) filters.bhk = bhk;
  const budget = positive(input.budget ?? input.budget_max, 1e12);
  if (budget) filters.budget = budget;
  const budgetMin = positive(input.budgetMin ?? input.budget_min, 1e12);
  if (budgetMin && (!budget || budgetMin < budget)) filters.budgetMin = budgetMin;
  const size = positive(input.size ?? input.size_min_sqm, 1e7);
  if (size) filters.size = size;

  if (typeof input.status === "string") {
    const status = PROJECT_STATUSES.find((item) => sameText(item, input.status));
    if (status) filters.status = status;
  }
  let unknownDeveloper = "";
  if (typeof input.developer === "string" && input.developer.trim()) {
    const wanted = norm(input.developer);
    const developer = developers.find((item) => item.slug === input.developer || developerKeys(item.name).includes(wanted) || has(norm(item.name), wanted));
    if (developer) filters.developer = developer.slug;
    else unknownDeveloper = wanted.replace(DEVELOPER_SUFFIXES, " ").replace(/\s+/g, " ").trim();
  }

  if (Array.isArray(input.keywords) || unknownDeveloper) {
    const taken = [filters.city, filters.area, developers.find((item) => item.slug === filters.developer)?.name].filter(Boolean).map(norm);
    const keywords = [unknownDeveloper, ...(Array.isArray(input.keywords) ? input.keywords : [])]
      .filter((item) => typeof item === "string")
      .map((item) => norm(item).replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim())
      .filter((item) => item.length >= 3 && item.length <= 30 && !GENERIC_KEYWORDS.has(item))
      .filter((item) => !taken.some((value) => value.includes(item) || item.includes(value)));
    if (keywords.length) filters.keywords = [...new Set(keywords)].slice(0, MAX_KEYWORDS);
  }
  return filters;
}

// ---------- chips ----------

const money2 = (value) => formatInr(value).replace(" Lakh", " L");

/** The filters as a flat list of removable chips: [{ key, label }]. */
export function filterChips(filters = {}, vocab = {}) {
  const chips = [];
  const add = (key, label) => label && chips.push({ key, label });
  if (filters.kind) add("kind", KINDS.find((item) => item.value === filters.kind)?.chip);
  if (filters.deal) add("deal", DEALS.find((item) => item.value === filters.deal)?.chip);
  if (filters.bhk) add("bhk", `${filters.bhk} BHK`);
  if (filters.area) add("area", filters.area);
  if (filters.city) add("city", filters.city);
  if (filters.budget) add("budget", `Up to ${money2(filters.budget)}`);
  if (filters.budgetMin) add("budgetMin", `${money2(filters.budgetMin)} and above`);
  if (filters.size) add("size", `${filters.size.toLocaleString("en-IN")} sq m or more`);
  if (filters.status) add("status", filters.status);
  if (filters.developer) add("developer", (vocab.developers || []).find((item) => item.slug === filters.developer)?.name || filters.developer);
  (filters.keywords || []).forEach((keyword) => add(`kw:${keyword}`, `“${keyword}”`));
  return chips;
}

/** Drop one chip's filter. */
export function withoutFilter(filters, key) {
  const next = { ...filters };
  if (key.startsWith("kw:")) {
    next.keywords = (next.keywords || []).filter((keyword) => keyword !== key.slice(3));
    if (!next.keywords.length) delete next.keywords;
  } else {
    delete next[key];
  }
  return next;
}

// ---------- scoring ----------

/**
 * How well one item answers the filters: `need` things were asked for, `score` of them
 * are met, and `why` names the ones that are (shown on the card).
 * `hits` are the keywords found in this item's text (worked out on the server).
 */
export function scoreItem(item, filters = {}, hits = []) {
  let need = 0;
  let score = 0;
  const why = [];
  const check = (wanted, met, label) => {
    if (!wanted) return;
    need += 1;
    if (met) {
      score += 1;
      why.push(label);
    }
  };
  check(filters.kind, item.kinds.includes(filters.kind), item.kindLabel);
  check(filters.deal, item.deals.includes(filters.deal), DEALS.find((deal) => deal.value === filters.deal)?.chip);
  check(filters.bhk, item.bhk.includes(filters.bhk), `${filters.bhk} BHK`);
  check(filters.area, has(item.place, norm(filters.area)), filters.area);
  check(filters.city, item.city === filters.city, item.city);
  check(filters.budget, Boolean(item.inr) && item.inr <= filters.budget, item.priceShort);
  check(filters.budgetMin, Boolean(item.inr) && (item.inrMax || item.inr) >= filters.budgetMin, item.priceShort);
  check(filters.size, Boolean(item.sizeSqm) && item.sizeSqm >= filters.size * 0.9, `${Math.round(item.sizeSqm || 0).toLocaleString("en-IN")} sq m`);
  check(filters.status, item.status === filters.status, item.status);
  check(filters.developer, item.developerSlug === filters.developer, item.developer);
  (filters.keywords || []).forEach((keyword) => check(keyword, hits.includes(keyword), keyword));
  return { need, score, why: [...new Set(why.filter(Boolean))] };
}

const CLOSEST_LIMIT = 6;

/**
 * Rank the catalogue for a set of filters.
 * Returns the rows to show, in order. When nothing meets every filter, the closest
 * few are shown instead and `closest` is true.
 */
export function rankItems(items, filters = {}, { hits = {}, sort = "best" } = {}) {
  const active = filterChips(filters).length > 0;
  const rows = items.map((item, index) => ({ item, index, ...scoreItem(item, filters, hits[item.id] || []) }));
  const exact = active ? rows.filter((row) => row.score === row.need).length : rows.length;
  const closest = active && exact === 0;

  rows.sort((a, b) => {
    if (active && b.score !== a.score) return b.score - a.score;
    if (sort === "low") return (a.item.inr || Number.MAX_SAFE_INTEGER) - (b.item.inr || Number.MAX_SAFE_INTEGER);
    if (sort === "high") return (b.item.inr || 0) - (a.item.inr || 0);
    return a.index - b.index;
  });

  const shown = !active ? rows : closest ? rows.filter((row) => row.score > 0).slice(0, CLOSEST_LIMIT) : rows.filter((row) => row.score === row.need);
  return { rows: shown, exact: closest ? 0 : exact, closest, active, total: items.length };
}
