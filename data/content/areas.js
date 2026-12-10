// Area pages (/areas/<slug>) from the Bainama site plan.
// Each page goes live for search engines once it has 3+ live listings or projects
// (see lib/site-plan.js). Content is deliberately factual; add local detail as the
// team verifies it on the ground.

export const AREAS = [
  {
    slug: "pari-chowk",
    name: "Pari Chowk",
    city: "Greater Noida",
    lat: 28.4631,
    lng: 77.5081,
    authority: "GNIDA",
    keyword: "pari chowk",
    volume: 22000,
    when: "Days 1-30",
    photo: "greater-noida-panorama",
    summary:
      "Pari Chowk is the big roundabout at the centre of Greater Noida where the Noida–Greater Noida Expressway ends and the Yamuna Expressway begins.",
    about: [
      "Pari Chowk is Greater Noida's best-known landmark: a large roundabout where the Noida–Greater Noida Expressway meets the start of the Yamuna Expressway (Zero Point is just beyond it). Around it sit the Knowledge Park education belt, the Alpha, Beta, Gamma and Delta sectors, Sector Pi and Omicron, and the India Expo Centre & Mart in Knowledge Park II.",
      "For property buyers the area matters for two reasons. The Jaypee Greens golf township next to it has become Greater Noida's luxury address, with several new towers launched by the Gaurs Group and CRC inside the golf estate. And because Pari Chowk is the gateway to the Yamuna Expressway, it is the closest established neighbourhood to Noida International Airport at Jewar.",
    ],
    reach: [
      "Pari Chowk metro station on the Noida–Greater Noida Aqua Line, with Alpha 1 and Delta 1 stations close by",
      "Noida–Greater Noida Expressway to Noida and the DND Flyway to Delhi",
      "Yamuna Expressway towards Noida International Airport (Jewar), Mathura and Agra",
    ],
    knownFor: ["Golf-course homes at Jaypee Greens", "Knowledge Park colleges and universities", "India Expo Centre & Mart exhibitions", "Gateway to the Yamuna Expressway"],
    nearby: ["kasna-greater-noida", "ecotech-3", "sector-150-noida"],
    faqs: [
      {
        q: "Where is Pari Chowk?",
        a: "Pari Chowk is in central Greater Noida, at the junction of the Noida–Greater Noida Expressway and the Yamuna Expressway, surrounded by Knowledge Park, the Greek-letter sectors and the Jaypee Greens township.",
      },
      {
        q: "Which metro station serves Pari Chowk?",
        a: "Pari Chowk station on the Aqua Line, which connects Greater Noida with Noida's Sector 51 and the Blue Line interchange.",
      },
      {
        q: "Which authority governs property around Pari Chowk?",
        a: "The Greater Noida Industrial Development Authority (GNIDA). Land is leased by the authority, so property here is leasehold.",
      },
    ],
  },
  {
    slug: "sector-62-noida",
    name: "Sector 62",
    city: "Noida",
    lat: 28.6211,
    lng: 77.3643,
    authority: "Noida",
    keyword: "sector 62 noida",
    volume: 4600,
    when: "Days 1-30",
    photo: "sector-62-offices",
    summary: "Sector 62 is Noida's institutional and office hub on NH-9, home to IT offices, colleges and hospitals.",
    about: [
      "Sector 62 is one of Noida's most important employment sectors. It combines institutional plots (colleges, research institutes and hospitals) with IT and corporate office buildings and a small industrial block, and it sits on NH-9 next to the Sector 63 industrial belt and Indirapuram in Ghaziabad.",
      "Demand here is driven by offices: IT and ITES firms, back offices and training institutes. That makes it the anchor area for office space in Noida, while the surrounding sectors supply rental housing for the people who work here.",
    ],
    reach: [
      "Noida Sector 62 and Noida Electronic City stations on the Blue Line",
      "NH-9 towards Ghaziabad and Delhi",
      "Short drive to the Sector 63 industrial area",
    ],
    knownFor: ["IT and corporate offices", "Institutional campuses and hospitals", "Office space for rent"],
    nearby: ["sector-63-noida", "sector-18-noida"],
    faqs: [
      {
        q: "Is Sector 62 Noida commercial or residential?",
        a: "Mostly institutional and commercial: offices, colleges, hospitals and a small industrial block, with residential sectors around it.",
      },
      {
        q: "Which metro stations are in Sector 62?",
        a: "Noida Sector 62 and Noida Electronic City, both on the Blue Line extension.",
      },
    ],
  },
  {
    slug: "sector-150-noida",
    name: "Sector 150",
    city: "Noida",
    lat: 28.437,
    lng: 77.481,
    authority: "Noida",
    keyword: "sector 150 noida",
    volume: 3500,
    when: "Days 1-30",
    photo: "noida-skyline-night",
    summary:
      "Sector 150 is a low-density residential sector on the Noida–Greater Noida Expressway, planned with a large share of green and sports land.",
    about: [
      "Sector 150 lies on the Noida–Greater Noida Expressway, near the Yamuna end of Noida. A large share of the sector was planned as green and sports land, so the group-housing towers here face more open space than most of Noida.",
      "It has become the expressway's launch cluster: several national developers, including Tata, ATS, Eldeco and Prestige, have projects here. Buyers like it for the greenery and for the drive to the Yamuna Expressway and Noida International Airport.",
    ],
    reach: [
      "Sector 148 metro station on the Aqua Line",
      "Noida–Greater Noida Expressway towards Noida, the DND Flyway and Pari Chowk",
      "Yamuna Expressway via Zero Point",
    ],
    knownFor: ["Low-density group housing", "Green and sports land", "New launches by national developers"],
    nearby: ["sector-135-noida", "pari-chowk"],
    faqs: [
      {
        q: "Why is Sector 150 Noida popular with homebuyers?",
        a: "Low density and a high share of green land, new projects by established developers, and expressway access towards Noida, Greater Noida and the airport.",
      },
      {
        q: "Which metro station is nearest to Sector 150?",
        a: "Sector 148 on the Aqua Line.",
      },
    ],
  },
  {
    slug: "sector-135-noida",
    name: "Sector 135",
    city: "Noida",
    lat: 28.498,
    lng: 77.4,
    authority: "Noida",
    keyword: "sector 135 noida",
    volume: 2100,
    when: "Days 31-60",
    photo: "",
    summary: "Sector 135 is part of the office and IT corridor along the Noida–Greater Noida Expressway.",
    about: [
      "Sector 135 belongs to the band of office sectors along the Noida–Greater Noida Expressway, where IT companies and corporate campuses have built large offices. It is one of the places firms look when they outgrow Sector 62 or want newer, larger floor plates.",
      "Residential demand around it comes from people working on the expressway, which supports rental housing in the neighbouring sectors.",
    ],
    reach: ["Sector 137 metro station on the Aqua Line", "Noida–Greater Noida Expressway"],
    knownFor: ["IT and corporate offices", "Expressway office corridor"],
    nearby: ["sector-150-noida", "sector-62-noida"],
    faqs: [
      {
        q: "What is Sector 135 Noida known for?",
        a: "Offices: it is part of the IT and corporate corridor along the Noida–Greater Noida Expressway.",
      },
    ],
  },
  {
    slug: "sector-18-noida",
    name: "Sector 18",
    city: "Noida",
    lat: 28.5705,
    lng: 77.3229,
    authority: "Noida",
    keyword: "sector 18 noida",
    volume: 1900,
    when: "Days 31-60",
    photo: "sector-18-mall",
    summary: "Sector 18 is Noida's main shopping and commercial district, next to the DLF Mall of India.",
    about: [
      "Sector 18 is Noida's central market: a dense grid of showrooms, banks, restaurants and offices, with the DLF Mall of India at its edge. Footfall is the highest in the city, which is why retail and showroom space here commands a premium.",
      "Most property here is commercial: shops, showrooms and small office floors above them.",
    ],
    reach: ["Noida Sector 18 metro station on the Blue Line", "DND Flyway and the Delhi border a short drive away"],
    knownFor: ["Retail and showrooms", "DLF Mall of India", "Shops for rent and sale"],
    nearby: ["sector-62-noida"],
    faqs: [
      {
        q: "Is Sector 18 Noida good for a shop?",
        a: "It has the highest footfall in Noida, so it suits retail that depends on walk-in customers; rents are correspondingly higher than in neighbourhood markets.",
      },
      {
        q: "Which metro station is in Sector 18?",
        a: "Noida Sector 18 station on the Blue Line.",
      },
    ],
  },
  {
    slug: "kasna-greater-noida",
    name: "Kasna",
    city: "Greater Noida",
    lat: 28.437,
    lng: 77.539,
    authority: "GNIDA",
    keyword: "kasna greater noida",
    volume: 1600,
    when: "Days 1-30",
    photo: "industrial-shed",
    summary: "Kasna is one of Greater Noida's main industrial areas, south of Pari Chowk on the Surajpur–Kasna Road.",
    about: [
      "Kasna is an industrial belt of Greater Noida along the Surajpur–Kasna Road, south of Pari Chowk. Its industrial sites host manufacturing units of every size, from small sheds to large plants.",
      "That makes it a natural place to look for a factory for rent in Greater Noida: industrial plots are leased by GNIDA, and many owners lease out built sheds.",
    ],
    reach: ["Surajpur–Kasna Road from Pari Chowk", "Yamuna Expressway and the Noida–Greater Noida Expressway via Pari Chowk"],
    knownFor: ["Factories and industrial sheds", "Factory for rent in Greater Noida"],
    nearby: ["pari-chowk", "ecotech-3"],
    faqs: [
      {
        q: "Is Kasna an industrial area?",
        a: "Yes. Kasna is one of Greater Noida's established industrial areas, with plots leased by GNIDA.",
      },
    ],
  },
  {
    slug: "sector-80-noida",
    name: "Sector 80",
    city: "Noida",
    lat: 28.553,
    lng: 77.405,
    authority: "Noida",
    keyword: "sector 80 noida",
    volume: 1500,
    when: "Days 31-60",
    photo: "",
    summary: "Sector 80 is an industrial sector in Noida's Phase 2 belt, near the Noida Special Economic Zone.",
    about: [
      "Sector 80 is an industrial sector in Noida's Phase 2 belt, near the Noida Special Economic Zone (NSEZ). Units here range from garment and export houses to electronics and engineering workshops.",
      "Buyers and tenants look here for mid-size factories with access to the export zone and to the Noida–Greater Noida Expressway.",
    ],
    reach: ["Sector 81 and NSEZ metro stations on the Aqua Line", "Noida–Greater Noida Expressway"],
    knownFor: ["Industrial units", "Export and garment manufacturing"],
    nearby: ["noida-phase-2", "sector-63-noida"],
    faqs: [
      {
        q: "What is Sector 80 Noida known for?",
        a: "Industry: it is part of Noida's Phase 2 industrial belt near the Noida Special Economic Zone.",
      },
    ],
  },
  {
    slug: "ecotech-3",
    name: "Ecotech 3",
    city: "Greater Noida",
    lat: 28.544,
    lng: 77.463,
    authority: "GNIDA",
    keyword: "ecotech 3",
    volume: 1000,
    when: "Days 1-30",
    photo: "",
    summary: "Ecotech 3 is a Greater Noida industrial area of small and mid-size factories and sheds.",
    about: [
      "Ecotech 3 (Ecotech-III) is one of the industrial areas planned by the Greater Noida authority, filled with small and mid-size factories and built sheds.",
      "Demand is mostly from MSME manufacturers who want a ready shed on lease, which makes it one of the most active areas for factory rentals in Greater Noida.",
    ],
    reach: ["Road connections to Greater Noida West and the Noida–Greater Noida Expressway"],
    knownFor: ["Small and mid-size factories", "Factory for rent"],
    nearby: ["kasna-greater-noida", "pari-chowk"],
    faqs: [
      {
        q: "Who governs Ecotech 3?",
        a: "The Greater Noida Industrial Development Authority (GNIDA), which leases the industrial plots.",
      },
    ],
  },
  {
    slug: "sector-63-noida",
    name: "Sector 63",
    city: "Noida",
    lat: 28.625,
    lng: 77.3817,
    authority: "Noida",
    keyword: "sector 63 noida",
    volume: 1000,
    when: "Days 1-30",
    photo: "sector-62-block-a",
    summary: "Sector 63 is one of Noida's busiest industrial sectors, with factories, warehouses and offices next to Sector 62.",
    about: [
      "Sector 63 sits beside Sector 62 on NH-9 and is one of Noida's busiest industrial sectors. Its plots hold factories, export houses, warehouses and an increasing number of offices in converted or newly built buildings.",
      "Because it mixes uses, Sector 63 is where many businesses look first for a factory, a warehouse or affordable office space in Noida.",
    ],
    reach: ["Noida Electronic City metro station on the Blue Line", "NH-9 towards Ghaziabad and Delhi"],
    knownFor: ["Factories", "Warehouses", "Affordable office space"],
    nearby: ["sector-62-noida", "noida-phase-2"],
    faqs: [
      {
        q: "Is Sector 63 Noida good for a factory or warehouse?",
        a: "Yes, it is one of Noida's established industrial sectors with factories, warehouses and offices side by side.",
      },
    ],
  },
  {
    slug: "noida-phase-2",
    name: "Noida Phase 2",
    city: "Noida",
    lat: 28.5415,
    lng: 77.3992,
    authority: "Noida",
    keyword: "noida phase 2",
    volume: 900,
    when: "Days 31-60",
    photo: "",
    summary: "Noida Phase 2 is the city's large industrial belt around the Noida Special Economic Zone and the Hosiery Complex.",
    about: [
      "Noida Phase 2 is a large industrial belt in the south-east of the city, built around the Noida Special Economic Zone (NSEZ) and the Hosiery Complex. Garment exporters, electronics makers and engineering firms make up much of the area.",
      "It is a priority area for factory buyers and tenants who want to be close to the export zone and the Noida–Greater Noida Expressway.",
    ],
    reach: ["NSEZ metro station on the Aqua Line", "Noida–Greater Noida Expressway"],
    knownFor: ["Noida Special Economic Zone", "Hosiery Complex", "Export manufacturing"],
    nearby: ["sector-80-noida", "sector-63-noida"],
    faqs: [
      {
        q: "What is in Noida Phase 2?",
        a: "Industrial units around the Noida Special Economic Zone and the Hosiery Complex, mostly garments, electronics and engineering.",
      },
    ],
  },
];

export const AREA_SLUGS = AREAS.map((area) => area.slug);

export function getArea(slug) {
  return AREAS.find((area) => area.slug === slug) || null;
}
