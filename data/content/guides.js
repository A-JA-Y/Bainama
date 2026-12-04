// Guides (/guides/<slug>). Template from the site plan: the answer first, the
// official source linked, a named author (Admin → Settings → Advisors), then a
// link to the hub the guide feeds. `updated` changes only when the facts change.

export const OFFICIAL = {
  upRera: { label: "UP RERA (Uttar Pradesh Real Estate Regulatory Authority)", url: "https://www.up-rera.in/" },
  noida: { label: "Noida Authority", url: "https://noidaauthorityonline.in/" },
  gnida: { label: "Greater Noida Industrial Development Authority (GNIDA)", url: "https://www.greaternoidaauthority.in/" },
  yeida: { label: "Yamuna Expressway Industrial Development Authority (YEIDA)", url: "https://www.yamunaexpresswayauthority.com/" },
  airport: { label: "Noida International Airport", url: "https://www.niairport.in/" },
};

export const GUIDES = [
  {
    slug: "yeida-plot-scheme",
    title: "YEIDA plot scheme: how the allotment works",
    keyword: "yeida plot scheme",
    volume: 9700,
    kd: 0,
    when: "Launch",
    updated: "2026-12-04",
    feeds: { label: "Plots on the Yamuna Expressway", href: "/plots/yamuna-expressway" },
    photo: "greater-noida-panorama",
    sources: ["yeida", "upRera"],
    answer:
      "A YEIDA plot scheme is a draw-based allotment of plots by the Yamuna Expressway Industrial Development Authority in its sectors along the Yamuna Expressway. You apply online while the scheme is open and pay the registration money stated in the scheme brochure; plots are allotted by a public draw; successful applicants then pay the balance and sign a lease deed (YEIDA land is leasehold, typically for 90 years). If you are not allotted a plot, the registration money is refunded under the brochure's terms.",
    sections: [
      {
        heading: "How a YEIDA residential plot scheme works",
        steps: [
          "YEIDA publishes the scheme brochure on its website: plot sizes, sectors, the rate per square metre, eligibility, reserved categories, payment plans and deadlines.",
          "You register and apply online within the scheme window, paying the registration money shown in the brochure.",
          "Eligible applications go into a public draw of lots. The results are published by YEIDA.",
          "Successful applicants receive an allotment letter and pay the allotment money, then the balance either in one go or in instalments with interest, as the brochure allows.",
          "After payment, the lease deed is executed and registered, possession is handed over, and you must build within the period the authority sets.",
        ],
      },
      {
        heading: "Who can apply",
        body: [
          "Eligibility is written into each brochure and changes from scheme to scheme. Typical conditions cover the applicant's age and citizenship, a limit on applications per family, and reserved quotas for specific categories. Read the brochure of the scheme you are applying to rather than relying on an older one.",
        ],
      },
      {
        heading: "Costs to plan for",
        bullets: [
          "Premium: the rate per square metre multiplied by the plot area.",
          "Preferential location charges for corner, park-facing or wide-road plots, where the brochure applies them.",
          "Lease rent, payable annually or as a one-time amount, as the scheme specifies.",
          "Stamp duty and registration on the lease deed, at Uttar Pradesh rates.",
          "Interest on instalments if you choose an instalment plan, and penalties for late payment.",
        ],
      },
      {
        heading: "Buying a YEIDA plot on resale",
        body: [
          "If you buy from an existing allottee, the lease is transferred with YEIDA's permission and a transfer charge. Before paying a token, check the allotment letter and lease deed, that all dues to YEIDA are paid, whether possession has been given, and how much time is left on the construction deadline.",
        ],
      },
    ],
    faqs: [
      { q: "Is a YEIDA plot freehold?", a: "No. YEIDA leases its land, usually for 90 years; you hold the lease rights, not freehold ownership." },
      { q: "What happens if I do not get a plot in the draw?", a: "Your registration money is refunded under the terms printed in the scheme brochure." },
      { q: "Where are new schemes announced?", a: "On YEIDA's official website, which publishes every brochure, deadline and draw result." },
      { q: "Can I sell a YEIDA plot after allotment?", a: "Transfers need YEIDA's permission and a transfer charge, and some schemes restrict transfers for a period; check your allotment terms." },
    ],
  },
  {
    slug: "yamuna-expressway",
    title: "Yamuna Expressway property: what to know before you buy",
    keyword: "yamuna expressway",
    volume: 9500,
    kd: 0,
    when: "Days 31-60",
    updated: "2026-12-04",
    feeds: { label: "New projects", href: "/projects" },
    photo: "yamuna-expressway",
    sources: ["yeida", "airport", "upRera"],
    answer:
      "The Yamuna Expressway is the 165 km six-lane access-controlled road from Greater Noida to Agra, starting at Zero Point just beyond Pari Chowk. The land along it is planned and leased by YEIDA, which has laid out residential, industrial and institutional sectors. Noida International Airport at Jewar, the Buddh International Circuit and YEIDA's planned Film City all sit on this corridor, so most buyers here are investing in airport-led growth. Check RERA registration, YEIDA approvals and realistic possession dates before you pay.",
    sections: [
      {
        heading: "What is on the corridor",
        bullets: [
          "Noida International Airport at Jewar, the corridor's biggest growth driver.",
          "The Buddh International Circuit, India's Formula 1 track, in the Jaypee Sports City area.",
          "YEIDA's planned Film City and its industrial and institutional sectors.",
          "Group-housing projects by private developers on YEIDA-leased land, and YEIDA's own plot schemes.",
        ],
      },
      {
        heading: "What you can buy",
        body: [
          "Three kinds of property dominate: flats in group-housing projects (always check the UP RERA registration), plots from YEIDA schemes or their resale, and industrial or commercial plots for businesses moving near the airport.",
        ],
      },
      {
        heading: "Checks before you pay",
        bullets: [
          "The project's UP RERA registration number, and that the promoter's name matches the brochure.",
          "That the developer holds a valid YEIDA lease for the land and is not in default on dues.",
          "The real drive time to the airport and to your workplace: 'near the airport' can mean 40 minutes.",
          "The developer's delivery record; several older projects on this corridor were completed years late.",
        ],
      },
    ],
    faqs: [
      { q: "How long is the Yamuna Expressway?", a: "About 165 km, from Greater Noida to Agra." },
      { q: "Who develops land along the Yamuna Expressway?", a: "YEIDA, the Yamuna Expressway Industrial Development Authority, which plans the sectors and leases the land." },
      { q: "Is property on the Yamuna Expressway leasehold?", a: "Yes. YEIDA leases its land, so plots and flats there are leasehold." },
      { q: "Which Bainama projects are on the Yamuna Expressway?", a: "See the projects listed below this guide; each shows its sector and RERA status." },
    ],
  },
  {
    slug: "jewar-airport-property",
    title: "Jewar airport and property: what the airport means for buyers",
    keyword: "jewar airport",
    volume: 39000,
    kd: 3,
    when: "Days 31-60",
    updated: "2026-12-04",
    feeds: { label: "Plots on the Yamuna Expressway", href: "/plots/yamuna-expressway" },
    photo: "buddh-circuit-aerial",
    photoNote: "The Buddh International Circuit, also on the Yamuna Expressway corridor.",
    sources: ["airport", "yeida"],
    answer:
      "Noida International Airport is being developed at Jewar in Gautam Buddh Nagar, on the Yamuna Expressway, by Yamuna International Airport Private Limited, a subsidiary of Zurich Airport International. Its first phase is designed for about 12 million passengers a year, with later phases planned to expand it. For property, the airport is the main reason prices along the Yamuna Expressway have risen: buyers expect jobs, logistics and housing demand around it. Check the airport's official website for the current status of flights and phases.",
    sections: [
      {
        heading: "How the airport affects property prices",
        body: [
          "Airports create demand in rings: logistics and warehousing first, then offices and hotels, then housing for the people who work there. Land and plot prices usually move years before that demand arrives, so buyers today are paying for growth that is still to come.",
        ],
      },
      {
        heading: "Where buyers are looking",
        bullets: [
          "YEIDA's residential sectors along the Yamuna Expressway, through YEIDA plot schemes and group-housing projects.",
          "Greater Noida around Pari Chowk, the established neighbourhood closest to the expressway.",
          "Noida's Sector 150 and the expressway sectors, for buyers who want Noida's infrastructure with a quick drive to the airport.",
        ],
      },
      {
        heading: "Watch-outs",
        bullets: [
          "Measure the real drive time to the terminal; marketing distances are often to the airport boundary.",
          "Prefer RERA-registered projects and YEIDA-approved plots over unapproved farmhouse or 'agricultural' land deals.",
          "Plan for a long holding period: infrastructure-led appreciation takes years, not months.",
        ],
      },
    ],
    faqs: [
      { q: "Where is the Noida International Airport?", a: "At Jewar in Gautam Buddh Nagar district, on the Yamuna Expressway in YEIDA's area." },
      { q: "Who is building Jewar airport?", a: "Yamuna International Airport Private Limited, a subsidiary of Zurich Airport International AG." },
      { q: "Is it a good time to buy near Jewar airport?", a: "It depends on your horizon. Buy approved property from credible developers, and expect to hold it for several years." },
    ],
  },
  {
    slug: "check-up-rera",
    title: "How to check a UP RERA number",
    keyword: "up rera",
    volume: 4100,
    kd: 1,
    when: "Days 31-60",
    updated: "2026-12-04",
    feeds: { label: "New projects", href: "/projects" },
    photo: "",
    sources: ["upRera"],
    answer:
      "Open the UP RERA website (up-rera.in), go to the project search and enter the registration number; project numbers in Uttar Pradesh start with UPRERAPRJ, and agent numbers start with UPRERAAGT. A valid record shows the promoter, the registered land, the sanctioned plan, the declared completion date and the quarterly progress updates. If the number does not match the project name and promoter you were given, do not pay a booking amount.",
    sections: [
      {
        heading: "Step by step",
        steps: [
          "Go to up-rera.in, the official website of the Uttar Pradesh Real Estate Regulatory Authority.",
          "Open the search for registered projects and enter the registration number (for example UPRERAPRJ followed by digits) or the project name.",
          "Open the project record and match the promoter name, project name and address with the brochure.",
          "Check the proposed completion date, the number of towers and units, and the latest quarterly progress report.",
          "To check a broker, search the agents' register for their UPRERAAGT number.",
        ],
      },
      {
        heading: "What to look for in the record",
        bullets: [
          "Registration validity: an expired registration without an extension is a warning sign.",
          "Promoter details and the land title or lease documents uploaded with the application.",
          "Sanctioned building plans and the carpet areas registered for each unit type.",
          "Quarterly updates that show construction actually moving.",
          "Complaints and orders against the project or promoter.",
        ],
      },
      {
        heading: "Projects outside Uttar Pradesh",
        body: [
          "Every state runs its own RERA portal: MahaRERA for Mumbai and Pune, K-RERA for Bengaluru, TS-RERA for Hyderabad, WBRERA for Kolkata and HP RERA for Shimla. Bainama shows the RERA number and its authority on every project page.",
        ],
      },
    ],
    faqs: [
      { q: "What does a UP RERA project number look like?", a: "It starts with UPRERAPRJ followed by digits." },
      { q: "Can a builder take bookings before RERA registration?", a: "No. Under RERA a promoter may not advertise, book or sell units in a project that needs registration until it is registered." },
      { q: "How do I check a property agent in Uttar Pradesh?", a: "Search the agents' register on up-rera.in for their UPRERAAGT registration number." },
      { q: "Where can I complain about a project?", a: "UP RERA accepts complaints online through its website." },
    ],
  },
  {
    slug: "leasehold-vs-freehold",
    title: "Leasehold vs freehold property in Noida",
    keyword: "leasehold vs freehold",
    volume: 200,
    kd: 1,
    when: "Days 61-90",
    updated: "2026-12-04",
    feeds: { label: "Factory for sale in Noida", href: "/factories" },
    photo: "",
    sources: ["noida", "gnida", "yeida"],
    answer:
      "Freehold means you own the land and the building outright, with no time limit. Leasehold means you hold the right to use the property for a fixed term under a lease from the land owner. In Noida, Greater Noida and the YEIDA area, the development authorities own the land and lease it, typically for 90 years, so almost every flat, plot, shop and factory there is leasehold. Before buying, check the lease deed, the years left on it, and the authority's rules and charges for transfers.",
    sections: [
      {
        heading: "What leasehold changes for a buyer",
        bullets: [
          "Transfers need the authority's permission and a transfer charge.",
          "The lease deed fixes the permitted use (residential, commercial, industrial) and the building rules.",
          "Lease rent may be payable to the authority, annually or as a one-time amount.",
          "Banks routinely lend against leasehold property in Noida and Greater Noida.",
        ],
      },
      {
        heading: "Can leasehold be converted to freehold?",
        body: [
          "Conversion to freehold is not generally available for authority land in Noida and Greater Noida. Ask the authority whether any scheme applies to a specific property, and do not pay extra for a 'freehold' claim you cannot verify on paper.",
        ],
      },
      {
        heading: "Checks before you buy",
        bullets: [
          "The original allotment letter and the registered lease (or sub-lease) deed.",
          "The years left on the lease.",
          "A no-dues certificate from the authority.",
          "For flats, that the builder's sub-lease deed can be executed and registered.",
        ],
      },
    ],
    faqs: [
      { q: "Is property in Noida freehold?", a: "Very rarely. Land in Noida is leased by the Noida Authority, typically for 90 years." },
      { q: "Is leasehold property a bad investment?", a: "Not in Noida, where nearly everything is leasehold; what matters is a clean lease, the years left and dues paid." },
      { q: "Do banks give home loans on leasehold flats?", a: "Yes. Banks lend against leasehold property in Noida and Greater Noida as a matter of routine." },
    ],
  },
  {
    slug: "noida-authority-transfer-charges",
    title: "Noida Authority transfer charges explained",
    keyword: "noida authority transfer charges",
    volume: 20,
    kd: null,
    when: "Days 61-90",
    updated: "2026-12-04",
    feeds: { label: "Factory for sale in Noida", href: "/factories" },
    photo: "",
    sources: ["noida"],
    answer:
      "When a leasehold property in Noida changes hands, the Noida Authority charges a transfer fee before it records the new lessee. The fee is calculated from the authority's current rate schedule for that category of property, and it differs for residential, commercial, industrial and institutional property and for transfers within a family. Check the current schedule with the authority before you agree a price, because the transfer charge can be a large part of the cost of buying a factory or a plot.",
    sections: [
      {
        heading: "How to estimate the charge before you buy",
        steps: [
          "Get the allotment details: category (residential, industrial, commercial, institutional), sector and plot area.",
          "Look up the current transfer rules and rates on the Noida Authority website or ask its relevant department.",
          "Ask the seller for a no-dues certificate; unpaid lease rent or penalties must be cleared before transfer.",
          "Agree in writing who pays the transfer charge, as it is a matter of negotiation.",
        ],
      },
      {
        heading: "Other costs on a transfer",
        bullets: [
          "Stamp duty and registration on the transfer deed at Uttar Pradesh rates.",
          "Any arrears of lease rent, interest or penalties.",
          "Processing fees and the cost of documents and NOCs.",
        ],
      },
    ],
    faqs: [
      { q: "Who pays the transfer charge in Noida?", a: "It is negotiable between buyer and seller; agree it in writing before the token." },
      { q: "Are transfers within a family charged the same?", a: "No. Family transfers are treated differently from sales to outsiders; check the current rules for the category." },
      { q: "Where do I find the current rates?", a: "On the Noida Authority's official website or from its department for that property category." },
    ],
  },
];

export function getGuide(slug) {
  return GUIDES.find((guide) => guide.slug === slug) || null;
}
