// Hub (pillar) and spoke pages from the Bainama site plan ("Site structure" sheet).
// `source` says what each page lists:
//   { kind: "listings", types, deals, cities }  -> listings (admin → Listings); leave `types` out for every type
//   { kind: "projects", cities, typology, statuses } -> projects (admin → Projects)
// Gates: "listings3" = needs 3+ live items; "plots" = needs at least one live plot item.

const NOIDA = ["Noida"];
const GREATER_NOIDA = ["Greater Noida", "Greater Noida West"];
const NCR = ["Noida", "Greater Noida", "Greater Noida West", "Yamuna Expressway"];
// The listing types (lib/listing-schema.js) each family of pages draws on.
const COMMERCIAL = ["office", "it-ites", "coworking", "retail", "shop", "showroom", "commercial-building", "commercial-plot", "hospital", "institutional"];
const FACTORY = ["factory", "shed", "industrial-building"];

export const HUBS = [
  {
    key: "commercial-property",
    name: "Commercial property",
    group: "Commercial",
    path: "/commercial-property",
    title: "Commercial property in Noida",
    keyword: "commercial property in noida",
    volume: 600,
    kd: 2,
    when: "Launch",
    photo: "sector-62-offices",
    source: { kind: "listings", types: COMMERCIAL, deals: ["sale", "rent", "pre-leased"], cities: NOIDA },
    intro:
      "Bainama lists offices, coworking seats, shops and pre-leased commercial property in Noida. Each listing shows the size, the price or rent and the location, so you can shortlist before you travel. Once our team has inspected a property in person, its listing also shows the date we verified it.",
    faqs: [
      {
        q: "Is commercial property in Noida freehold or leasehold?",
        a: "Almost all land in Noida is allotted by the Noida Authority on a long lease, so buyers acquire leasehold rights rather than freehold ownership. Where we have them, a Bainama listing shows the allotting authority and the years left on the lease.",
      },
      {
        q: "What should I check before buying an office or shop in Noida?",
        a: "The lease deed and allotment letter, the occupancy or completion certificate, the approved building plan, the fire NOC, any dues to the authority or maintenance agency, and whether the sale needs authority permission and transfer charges. For a pre-leased unit, also read the tenant's lease: rent, escalation, lock-in and the years remaining.",
      },
      {
        q: "Which parts of Noida suit offices and shops?",
        a: "Office demand is concentrated in Sector 62, Sector 63 and the IT corridor along the Noida–Greater Noida Expressway; retail and showroom demand peaks around Sector 18. Our area pages show what we currently have in each.",
      },
      {
        q: "How current are the prices and rents?",
        a: "A listing our team has inspected carries the date we verified it. One without a date has not been checked by us yet, so confirm the price or rent before you plan a visit. When a property is leased or sold we mark it for 30 days and then take it down.",
      },
      {
        q: "Is GST charged on commercial rent?",
        a: "Yes. Renting commercial property is a taxable service, and GST at 18% applies when the landlord is registered. Ask whether a quoted rent includes it.",
      },
    ],
    spokes: [
      {
        key: "coworking-noida",
        name: "Coworking space in Noida",
        title: "Coworking space in Noida",
        keyword: "coworking space in noida",
        volume: 1000,
        kd: 1,
        when: "Launch",
        source: { kind: "listings", types: ["coworking"], deals: ["rent"], cities: NOIDA },
        intro:
          "Coworking desks, cabins and managed offices in Noida, with the seat count, the monthly price per seat and what the price includes where we have them. Most operators cluster in Sector 62, Sector 63 and the expressway sectors.",
        faqs: [
          {
            q: "What does a coworking seat in Noida usually include?",
            a: "A desk, internet, power backup, housekeeping and some meeting-room credits; parking, printing and dedicated cabins are often extra. Each listing states what is included.",
          },
          {
            q: "Is GST extra on coworking prices?",
            a: "Usually yes: GST at 18% applies to coworking and office rent. Check whether the quoted seat price includes it.",
          },
          {
            q: "Can a coworking centre provide a registered business address?",
            a: "Many operators offer address and GST registration support for members; it depends on the operator and the plan, so ask before you sign.",
          },
        ],
      },
      {
        key: "office-space-noida",
        name: "Office space in Noida",
        title: "Office space in Noida",
        keyword: "office space in noida",
        volume: 600,
        kd: 0,
        when: "Launch",
        source: { kind: "listings", types: ["office", "it-ites"], deals: ["sale", "rent", "pre-leased"], cities: NOIDA },
        intro:
          "Office space for rent and sale in Noida, with the area and the asking price or rent on each listing, and the date we verified it once our team has inspected it. Sector 62, Sector 63 and the expressway sectors hold most of the stock.",
        faqs: [
          {
            q: "What lease terms are common for offices in Noida?",
            a: "Commercial leases usually include a security deposit, a lock-in period and a periodic rent escalation. These are negotiated per deal; where we know the owner's expectations, we note them on the listing.",
          },
          {
            q: "Should I rent a furnished or bare-shell office?",
            a: "Bare shell is cheaper per square foot but needs fit-out money and time; furnished or plug-and-play offices cost more each month but let you move in at once.",
          },
          {
            q: "Is office space for rent in Noida taxed?",
            a: "Yes, GST at 18% applies to commercial rent when the landlord is registered, and tenants deduct TDS where the law requires it.",
          },
        ],
      },
      {
        key: "shops-noida",
        name: "Shops for rent and sale",
        title: "Shops for rent and sale in Noida",
        keyword: "shop for rent in noida",
        volume: 150,
        kd: 0,
        when: "Days 31-60",
        source: { kind: "listings", types: ["shop", "showroom", "retail"], deals: ["sale", "rent", "pre-leased"], cities: NOIDA },
        intro:
          "Shops and showrooms for rent and sale in Noida's markets, with frontage, floor, carpet area and the footfall drivers nearby. Sector 18 commands the highest rents; neighbourhood markets in the residential sectors cost far less.",
        faqs: [
          {
            q: "Where are the busiest shopping areas in Noida?",
            a: "Sector 18 and the area around the DLF Mall of India have the highest footfall; each residential sector also has its own market.",
          },
          {
            q: "What should I check before renting a shop?",
            a: "Permitted use under the lease, frontage and visibility, parking, the signage rules of the market association, maintenance charges and whether the shop has a separate electricity meter.",
          },
        ],
      },
      {
        key: "pre-leased",
        name: "Pre-leased property",
        title: "Pre-leased commercial property in Noida",
        keyword: "pre leased property",
        volume: 150,
        kd: 0,
        when: "Days 31-60",
        gate: "listings3",
        source: { kind: "listings", deals: ["pre-leased"], cities: NCR },
        intro:
          "Pre-leased (tenanted) commercial property in Noida and Greater Noida, for investors who want rent from day one. Each listing shows the rental income and the yield on the asking price, with the lease term and the tenant where they are given.",
        faqs: [
          {
            q: "What is pre-leased property?",
            a: "A property sold with a tenant already in place, so the buyer receives rent from the day of purchase. The value depends on the rent, the tenant's strength and how many years of the lease remain.",
          },
          {
            q: "How do I judge a pre-leased deal?",
            a: "Divide the annual rent by the price for the gross yield, then read the lease: lock-in, escalation, the tenant's exit rights and who pays maintenance and taxes.",
          },
        ],
      },
      {
        key: "greater-noida",
        name: "Commercial property, Greater Noida",
        title: "Commercial property in Greater Noida",
        keyword: "commercial property in greater noida",
        volume: 100,
        kd: 0,
        when: "Days 1-30",
        source: { kind: "listings", types: COMMERCIAL, deals: ["sale", "rent", "pre-leased"], cities: GREATER_NOIDA },
        intro:
          "Offices, shops and showrooms in Greater Noida, listed separately from Noida because buyers search the two cities differently and the authority, rates and rules differ (GNIDA instead of the Noida Authority).",
        faqs: [
          {
            q: "Who allots commercial land in Greater Noida?",
            a: "The Greater Noida Industrial Development Authority (GNIDA). As in Noida, property is leasehold and transfers need the authority's permission.",
          },
        ],
      },
    ],
  },
  {
    key: "factories",
    name: "Factories",
    group: "Commercial",
    path: "/factories",
    title: "Factory for sale in Noida",
    keyword: "factory for sale in noida",
    volume: 150,
    kd: 0,
    when: "Launch",
    photo: "industrial-shed",
    source: { kind: "listings", types: FACTORY, deals: ["sale"], cities: NOIDA },
    intro:
      "Factories for sale in Noida with the facts manufacturers ask for first: the plot or covered area, the price and the location. Once our team has inspected a factory, its listing also shows the date we verified it and what we recorded: sanctioned power load in kVA, floor height, building age, fire NOC status and the years left on the industrial lease.",
    faqs: [
      {
        q: "How does a factory sale work in Noida?",
        a: "Industrial plots in Noida are leased by the Noida Authority, so selling a factory means transferring the lease. The authority's permission is needed and transfer charges are payable under its current schedule; see our guide to Noida Authority transfer charges.",
      },
      {
        q: "How much power load do I need?",
        a: "Add up the connected load of your machines and keep headroom for growth. Each listing shows the sanctioned load in kVA, so you can rule out units that would need an upgrade.",
      },
      {
        q: "Can I run any kind of industry from a Noida factory?",
        a: "The permitted activity is set by the lease deed and the authority's rules. A change of trade may need approval, and polluting units need consent from the Uttar Pradesh Pollution Control Board.",
      },
      {
        q: "Which industrial areas does Bainama cover?",
        a: "In Noida: Sectors 57–65, Sector 80 and Phase 2 around the Noida Special Economic Zone. In Greater Noida: Ecotech 3, Kasna and the Surajpur side.",
      },
      {
        q: "Why does building age matter?",
        a: "Older buildings may need structural repairs, new wiring or fire-safety upgrades before they pass inspection. We record the age at every site visit because most listings elsewhere leave it out.",
      },
    ],
    spokes: [
      {
        key: "for-rent-noida",
        name: "Factory for rent in Noida",
        title: "Factory for rent in Noida",
        keyword: "factory for rent in noida",
        volume: 100,
        kd: 0,
        when: "Launch",
        source: { kind: "listings", types: FACTORY, deals: ["rent"], cities: NOIDA },
        intro:
          "Factories and industrial sheds for rent in Noida, with the rent and the area on each listing. Once our team has made a site visit, the listing also shows the power load, floor height and loading access we recorded. Renting is the faster route for most MSMEs because it avoids the authority transfer process.",
        faqs: [
          {
            q: "What deposit do factory owners in Noida ask for?",
            a: "Most ask for a refundable security deposit of a few months' rent plus the first month in advance; the exact figure is negotiated, and shown on the listing when we know it.",
          },
          {
            q: "Do I need the authority's permission to rent a factory?",
            a: "Leasing out an industrial unit is governed by the lease deed and the authority's rules; owners usually handle any approval. Ask to see it before you sign.",
          },
        ],
      },
      {
        key: "for-rent-greater-noida",
        name: "Factory for rent, Greater Noida",
        title: "Factory for rent in Greater Noida",
        keyword: "factory for rent in greater noida",
        volume: 60,
        kd: null,
        when: "Launch",
        source: { kind: "listings", types: FACTORY, deals: ["rent"], cities: GREATER_NOIDA },
        intro:
          "Factories and sheds for rent in Greater Noida's industrial areas (Ecotech, Kasna and Surajpur), with the rent and area on each listing. A listing shows the date we verified it once our team has visited.",
        faqs: [
          {
            q: "Which Greater Noida areas have the most factories for rent?",
            a: "Ecotech 3, Kasna and the Surajpur industrial area; our area pages list the units we currently have in each.",
          },
        ],
      },
      {
        key: "for-sale-greater-noida",
        name: "Factory for sale, Greater Noida",
        title: "Factory for sale in Greater Noida",
        keyword: "factory for sale in greater noida",
        volume: 50,
        kd: 0,
        when: "Launch",
        source: { kind: "listings", types: FACTORY, deals: ["sale"], cities: GREATER_NOIDA },
        intro:
          "Factories for sale in Greater Noida, with GNIDA lease details, power load, built-up area and building age. Search results for Greater Noida differ from Noida's, so we keep them on their own page.",
        faqs: [
          {
            q: "Who approves a factory transfer in Greater Noida?",
            a: "The Greater Noida Industrial Development Authority (GNIDA), which charges a transfer fee under its own schedule.",
          },
        ],
      },
    ],
  },
  {
    key: "warehouses",
    name: "Warehouses",
    group: "Commercial",
    path: "/warehouses",
    title: "Warehouse for rent in Noida",
    keyword: "warehouse for rent in noida",
    volume: 150,
    kd: 0,
    when: "Launch",
    photo: "logistics-warehouse",
    source: { kind: "listings", types: ["warehouse"], deals: ["rent"], cities: NOIDA },
    intro:
      "Warehouses and godowns for rent in Noida, with the rent and the area on each listing. Once our team has inspected a warehouse, its listing also shows the date we verified it and what we recorded: clear height, loading docks, truck access, power and fire NOC.",
    faqs: [
      {
        q: "What should a warehouse listing tell me?",
        a: "Covered area, clear height under the roof, number of loading docks, floor strength, truck turning space, power load and fire NOC status. Bainama records all of them at the site visit.",
      },
      {
        q: "Is a warehouse in Noida or Greater Noida better?",
        a: "Noida is closer to Delhi customers; Greater Noida usually offers larger sheds at lower rent and easier access to the expressways. Compare the drive to your customers, not just the rent.",
      },
      {
        q: "Do warehouse rents include maintenance?",
        a: "Usually not. Ask about maintenance charges, electricity, security and who pays property tax; where we know the owner's terms, we note them on the listing.",
      },
      {
        q: "Can I get a small warehouse?",
        a: "Yes. Our small-warehouse page lists compact godowns for MSMEs and e-commerce sellers once we have three or more units listed.",
      },
    ],
    spokes: [
      {
        key: "small-noida",
        name: "Small warehouses",
        title: "Small warehouse for rent in Noida",
        keyword: "small warehouse for rent in noida",
        volume: 50,
        kd: null,
        when: "Days 1-30",
        gate: "listings3",
        source: { kind: "listings", types: ["warehouse"], deals: ["rent"], cities: NOIDA, maxCoveredAreaSqm: 1000 },
        intro:
          "Compact warehouses and godowns in Noida (up to about 1,000 sq m covered) for MSMEs, distributors and online sellers, with the rent and area on each listing.",
        faqs: [
          {
            q: "What counts as a small warehouse?",
            a: "On Bainama, a covered area of up to about 1,000 square metres (roughly 10,750 sq ft).",
          },
        ],
      },
      {
        key: "for-rent-greater-noida",
        name: "Warehouse for rent, Greater Noida",
        title: "Warehouse for rent in Greater Noida",
        keyword: "warehouse for rent in greater noida",
        volume: 30,
        kd: null,
        when: "Days 1-30",
        source: { kind: "listings", types: ["warehouse"], deals: ["rent"], cities: GREATER_NOIDA },
        intro: "Warehouses for rent in Greater Noida, with the rent and area on each listing, and the date we verified it once our team has visited.",
        faqs: [
          {
            q: "Why look for a warehouse in Greater Noida?",
            a: "Larger plots, generally lower rents and quick access to the Yamuna Expressway and the Eastern Peripheral Expressway network.",
          },
        ],
      },
      {
        key: "for-sale-noida",
        name: "Warehouse for sale",
        title: "Warehouse for sale in Noida and Greater Noida",
        keyword: "warehouse for sale in noida",
        volume: 30,
        kd: null,
        when: "Days 1-30",
        source: { kind: "listings", types: ["warehouse"], deals: ["sale", "pre-leased"], cities: NCR },
        intro: "Warehouses for sale in Noida and Greater Noida, including tenanted (pre-leased) units, with lease and authority details.",
        faqs: [
          {
            q: "Can I buy a warehouse with a tenant in it?",
            a: "Yes. Pre-leased warehouses are sold with the tenant in place; read the lease for rent, escalation and lock-in before you buy.",
          },
        ],
      },
    ],
  },
  {
    key: "plots",
    name: "Plots",
    group: "Commercial",
    path: "/plots",
    title: "Plots in Greater Noida",
    keyword: "plots in greater noida",
    volume: 600,
    kd: 0,
    when: "Launch",
    gate: "plots",
    photo: "greater-noida-panorama",
    source: { kind: "listings", types: ["plot"], deals: ["sale"], cities: GREATER_NOIDA, projectTypes: ["Plots"] },
    intro:
      "Residential plots in Greater Noida, on resale from GNIDA allottees and in approved private townships. Each plot shows its size, sector, facing, the years left on the lease and the transfer process before you pay a token.",
    faqs: [
      {
        q: "Who allots residential plots in Greater Noida?",
        a: "The Greater Noida Industrial Development Authority (GNIDA) allots plots through schemes. Buying on resale means transferring the lease with GNIDA's permission.",
      },
      {
        q: "Are Greater Noida plots freehold?",
        a: "No. Authority plots are leasehold (typically 90 years). Read our leasehold vs freehold guide before you buy.",
      },
      {
        q: "What are authority plots and township plots?",
        a: "Authority plots are allotted directly by GNIDA or YEIDA; township plots are sold by private developers on land they hold. Check RERA registration for any township plot.",
      },
      {
        q: "Is there a deadline to build on a plot?",
        a: "Authority allotments usually require construction within a set period, with extension fees for delays. Check the deadline on the allotment and lease papers.",
      },
    ],
    spokes: [
      {
        key: "noida",
        name: "Plots in Noida",
        title: "Plots in Noida",
        keyword: "plots in noida",
        volume: 600,
        kd: 2,
        when: "Days 1-30",
        gate: "plots",
        source: { kind: "listings", types: ["plot"], deals: ["sale"], cities: NOIDA, projectTypes: ["Plots"] },
        intro:
          "Residential plots for sale in Noida's sectors, mostly on resale from Noida Authority allottees, with the lease details shown where we have them.",
        faqs: [
          {
            q: "Can I still buy a plot from the Noida Authority?",
            a: "Fresh residential plot schemes in Noida are rare now; most purchases are resales of existing allotments, transferred with the authority's permission.",
          },
        ],
      },
      {
        key: "yamuna-expressway",
        name: "Yamuna Expressway plots",
        title: "Plots on the Yamuna Expressway",
        keyword: "yamuna expressway plots",
        volume: 350,
        kd: 0,
        when: "Days 1-30",
        source: { kind: "listings", types: ["plot", "industrial-plot"], deals: ["sale"], cities: ["Yamuna Expressway"], projectTypes: ["Plots"] },
        intro:
          "Plots along the Yamuna Expressway in YEIDA's sectors, from authority scheme resales to approved townships, many of them a short drive from Noida International Airport.",
        faqs: [
          {
            q: "How do YEIDA plot schemes work?",
            a: "YEIDA allots plots by draw. Read our YEIDA plot scheme guide for the steps, costs and checks.",
          },
          {
            q: "Are Yamuna Expressway plots a good investment?",
            a: "Prices depend on the pace of the airport, industry and infrastructure around them. Buy approved plots with clear title, and plan for a long holding period.",
          },
        ],
      },
      {
        key: "industrial-greater-noida",
        name: "Industrial plots, Greater Noida",
        title: "Industrial plots in Greater Noida",
        keyword: "industrial plot in greater noida",
        volume: 90,
        kd: 0,
        when: "Launch",
        source: { kind: "listings", types: ["industrial-plot"], deals: ["sale"], cities: GREATER_NOIDA },
        intro:
          "Industrial plots in Greater Noida's industrial areas, with GNIDA allotment details, plot size, road width and the construction deadline on the lease.",
        faqs: [
          {
            q: "Can I buy an industrial plot directly from GNIDA?",
            a: "GNIDA opens industrial plot schemes from time to time; between schemes, plots change hands by lease transfer with the authority's approval.",
          },
        ],
      },
    ],
  },
  {
    key: "homes",
    name: "Flats and homes",
    group: "Residential",
    path: "/homes",
    title: "Flats in Noida",
    keyword: "flats in noida",
    volume: 2100,
    kd: 1,
    when: "Launch",
    photo: "noida-skyline-night",
    source: { kind: "projects", cities: NCR },
    intro:
      "Flats and apartments in Noida, Greater Noida and on the Yamuna Expressway from projects Bainama sells. Every project page shows the RERA number linked to the regulator, carpet areas, the price list with its date, the payment plan and possession.",
    faqs: [
      {
        q: "What is the difference between carpet area and super area?",
        a: "Carpet area is the usable floor area inside a flat's walls, and RERA requires prices to be based on it. Super area adds a share of common areas such as lobbies, lifts and the clubhouse.",
      },
      {
        q: "How do I check that a project in Noida is RERA registered?",
        a: "Search its registration number on the UP RERA website; our guide shows the steps. Every project page on Bainama links its RERA number.",
      },
      {
        q: "Are flats in Noida freehold?",
        a: "No. Group housing in Noida and Greater Noida is built on land leased from the authority, so buyers get leasehold rights through a sub-lease deed registered at the time of handover.",
      },
      {
        q: "Should I buy ready-to-move or under construction?",
        a: "Ready-to-move flats cost more but you can inspect what you buy and avoid delay risk; under-construction projects are cheaper with staggered payments but depend on the builder delivering on time.",
      },
    ],
    spokes: [
      {
        key: "greater-noida",
        name: "Flats in Greater Noida",
        title: "Flats in Greater Noida",
        keyword: "flats in greater noida",
        volume: 1400,
        kd: 0,
        when: "Launch",
        source: { kind: "projects", cities: ["Greater Noida"] },
        intro:
          "Flats and luxury residences in Greater Noida from projects Bainama sells, including the golf-course towers at Jaypee Greens near Pari Chowk.",
        faqs: [
          {
            q: "Is Greater Noida cheaper than Noida?",
            a: "On average yes, with larger plots and more open space, though the golf-course projects at Jaypee Greens are priced at the top of the market.",
          },
        ],
      },
      {
        key: "2-bhk-noida",
        name: "2 BHK flats in Noida",
        title: "2 BHK flats in Noida",
        keyword: "2 bhk flat in noida",
        volume: 800,
        kd: 1,
        when: "Launch",
        source: { kind: "projects", cities: NCR, typology: "2 BHK" },
        intro: "Projects with 2 BHK apartments in Noida, Greater Noida and the Yamuna Expressway that Bainama sells, with carpet areas and prices.",
        faqs: [
          {
            q: "What carpet area should a 2 BHK have?",
            a: "It varies widely by project; compare carpet areas (not super areas) on each project's price list.",
          },
        ],
      },
      {
        key: "3-bhk-noida",
        name: "3 BHK flats in Noida",
        title: "3 BHK flats in Noida",
        keyword: "3 bhk flats in noida",
        volume: 1000,
        kd: 2,
        when: "Days 1-30",
        source: { kind: "projects", cities: NCR, typology: "3 BHK" },
        intro: "Projects with 3 BHK apartments in Noida, Greater Noida and the Yamuna Expressway that Bainama sells, from mid-segment towers to golf-course residences.",
        faqs: [
          {
            q: "Are 3 BHK flats in demand in Noida?",
            a: "They are the most searched configuration among families upgrading, which keeps both prices and resale liquidity strong.",
          },
        ],
      },
      {
        key: "ready-to-move-noida",
        name: "Ready to move flats",
        title: "Ready to move flats in Noida",
        keyword: "ready to move flats in noida",
        volume: 300,
        kd: 0,
        when: "Days 31-60",
        source: { kind: "projects", cities: NCR, statuses: ["Ready to Move"] },
        intro: "Ready-to-move flats in Noida and Greater Noida that you can inspect and occupy now, with the occupancy certificate status checked.",
        faqs: [
          {
            q: "What should I check in a ready-to-move flat?",
            a: "The occupancy certificate, the actual carpet area, pending maintenance and electricity dues, and that the sub-lease deed can be registered without delay.",
          },
        ],
      },
      {
        key: "greater-noida-west",
        name: "Flats in Greater Noida West",
        title: "Flats in Greater Noida West",
        keyword: "flats in greater noida west",
        volume: 150,
        kd: 0,
        when: "Days 1-30",
        source: { kind: "projects", cities: ["Greater Noida West"] },
        intro: "Flats in Greater Noida West (also called Noida Extension) from projects Bainama sells.",
        faqs: [
          {
            q: "Is Noida Extension the same as Greater Noida West?",
            a: "Yes. Both names describe the same area, which falls under GNIDA rather than the Noida Authority.",
          },
        ],
      },
    ],
  },
];

export const ALL_HUB_PAGES = HUBS.flatMap((hub) => [
  { ...hub, hubKey: hub.key, isPillar: true },
  ...hub.spokes.map((spoke) => ({
    ...spoke,
    hubKey: hub.key,
    hubName: hub.name,
    hubTitle: hub.title,
    group: hub.group,
    photo: spoke.photo || hub.photo,
    path: `${hub.path}/${spoke.key}`,
    isPillar: false,
  })),
]);

export function getHub(key) {
  return HUBS.find((hub) => hub.key === key) || null;
}

export function getSpoke(hubKey, spokeKey) {
  const hub = getHub(hubKey);
  const spoke = hub?.spokes.find((item) => item.key === spokeKey);
  return hub && spoke ? ALL_HUB_PAGES.find((page) => page.path === `${hub.path}/${spoke.key}`) : null;
}
