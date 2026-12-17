// Words for the browse pages (/listings and /listings/<segment>).
// The structure itself (segments, Buy or Rent / Lease, types) is in lib/listing-schema.js;
// the listings come from the database. `photo` is a key in data/content/photos.js.

export const LISTINGS_PAGE = {
  title: "Commercial, industrial and warehouse property",
  lede: "Choose a city or location, then the kind of property and whether you want to buy or to rent / lease. Every list is drawn from the properties we have on offer right now.",
  description:
    "Commercial, industrial, warehouse and preleased property in Noida, Greater Noida and along the Yamuna Expressway. Pick a city or location, buy or rent / lease, and the type.",
  photo: "noida-skyline-night",
};

export const SEGMENT_PAGES = {
  commercial: {
    title: "Commercial property",
    lede: "Offices, retail space, shops, showrooms and IT / ITES space, to buy or to take on rent or lease. Narrow the list by city, location and type.",
    photo: "sector-62-offices",
    ask: "e.g. 5,000 sq ft office in Sector 62, up to ₹6 Cr",
  },
  industrial: {
    title: "Industrial property",
    lede: "Factories, industrial plots, sheds, office buildings and industrial buildings, to buy or to take on rent or lease. Narrow the list by city, location and type.",
    photo: "industrial-shed",
    ask: "e.g. 2,000 sq m shed with 150 kVA in Ecotech 3",
  },
  warehouse: {
    title: "Warehouses",
    lede: "Warehouses and storage space, to buy or to take on rent or lease. Narrow the list by city and location.",
    photo: "logistics-warehouse",
    ask: "e.g. 20,000 sq ft warehouse on rent near the expressway",
  },
  preleased: {
    title: "Preleased property",
    lede: "Offices, retail space and warehouses sold with a tenant already in place, so the buyer receives rent from the day the sale completes. Preleased property is for purchase only.",
    photo: "sector-18-mall",
    ask: "e.g. preleased office, ₹10 Cr budget, bank or MNC tenant",
  },
};
