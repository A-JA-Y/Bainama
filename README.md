# Bainama

A Next.js marketplace for new residential projects and commercial property in Noida, Greater Noida and along the Yamuna Expressway, with an admin area to add, edit and delete projects and listings.

- **Search** (`/search`): ask for what you need in English, Hindi or Hinglish, typed or spoken ("Noida mein 3 BHK, 3 crore tak"). AI reads the question, the results are ranked and shown on a map.
- **Home page**: the search box, featured projects, commercial property types, live listings (once there are some), upcoming launches, developers and guides.
- **Project pages** (`/projects/<slug>`): gallery, overview, price list, floor plans, amenities, location, RERA, developer, FAQs, EMI calculator and an enquiry form.
- **Commercial hubs** (`/commercial-property`, `/factories`, `/warehouses`, `/plots`, `/homes`) and their spoke pages, **area pages** (`/areas/<area>`), **guides** (`/guides/<topic>`), **developers**, **upcoming projects**, single **listings** (`/listing/<id>-<type>-<area>`) and the trust pages (about, how we verify, contact, list your property, privacy).
- **Admin** (`/admin`): projects, commercial listings, image and brochure uploads, enquiries (with CSV export), site settings and the site plan.

The page list, URLs, keywords and launch gates come from the site structure plan (`lib/site-plan.js`, `data/content/*.js`).

## Run locally

Requires Node.js 20.9 or newer.

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run hash-password
```

Paste the two lines it prints into `.env.local`, set `BAINAMA_ADMIN_EMAIL`, then start the app:

```bash
npm run dev
```

Open http://localhost:3000 for the site and http://localhost:3000/admin to sign in.

Before committing, run:

```bash
npm run lint
```

```bash
npm run build
```

## Environment variables

| Variable | Required | What it does |
| --- | --- | --- |
| `BAINAMA_ADMIN_EMAIL` | Yes | Email used to sign in to `/admin`. |
| `BAINAMA_ADMIN_PASSWORD_HASH` | Yes (production) | scrypt hash of the admin password, from `npm run hash-password`. |
| `BAINAMA_ADMIN_SESSION_SECRET` | Yes (production) | 32+ random characters that sign the admin session cookie. `npm run hash-password` prints one. Changing it signs everyone out. |
| `BAINAMA_ADMIN_PASSWORD` | No | Plain-text password, accepted instead of the hash for local development only. Do not use it on a server. |
| `BAINAMA_DATA_DIR` | Recommended | Folder for saved data and uploads. Defaults to `./storage`. Point it at a persistent disk in production. |
| `NEXT_PUBLIC_SITE_URL` | Yes (production) | Public address, e.g. `https://bainama.in`. Used for canonical links, the sitemap and social previews. |
| `GROQ_API_KEY` | No | Turns on AI search. Create a free key at https://console.groq.com/keys. Without it the search box uses the built-in reader, which understands the common phrasings but not free-form questions. |
| `GROQ_MODEL` | No | The Groq model that reads search questions. Defaults to `openai/gpt-oss-20b`. |
| `BAINAMA_STAGING_PASSWORD` | No | When set, the whole site asks for this password (HTTP Basic auth, any username) and tells search engines not to index it. Use it on a staging copy. |

Admin sessions last 8 hours. Five failed sign-ins from one address pause sign-in from that address for 15 minutes, and 50 failed sign-ins from anywhere pause it for everyone for 15 minutes (people already signed in stay signed in).

## Search and maps

- **How search works.** The question goes to Groq (`lib/ai-search.js`), which returns filters only: type, buy or rent, city, locality, bedrooms, budget, size, status, developer and a few keywords. The site checks each value against the live catalogue and ranks the results itself (`lib/search.js`), so the AI cannot invent a property or a price. If nothing matches everything, the closest few are shown and labelled as such.
- **When AI is unavailable** (no key, Groq slow or over its limit) the built-in reader answers instead, so search never fails. Answers are cached for 12 hours, one address can ask 12 AI questions a minute and the whole site 120, to protect the Groq quota. These limits are kept in memory, per server process. A question costs about 600 Groq tokens, so Groq's free plan (8,000 tokens a minute) covers roughly 13 new questions a minute across all visitors; beyond that the built-in reader takes over until the allowance refills. A paid Groq plan lifts this.
- **What is sent to Groq**: the question text only. This is stated on `/privacy`.
- **Maps** use Leaflet with Esri's grey base map and need no key. They appear on `/search`, `/projects`, area pages and listing pages, and `/map` ("Map view" in the menu) shows every property on one large map with the same properties listed by city underneath. Project pages keep their Google Maps embed. Pins that would overlap are shown as one pin with a count; selecting it zooms in.
- **Pins.** A project's pin comes from **Map pin latitude / longitude** in Admin → Projects → Location; leave both empty to keep it off the map. A commercial listing is drawn at the centre of its area (`lat`/`lng` in `data/content/areas.js`), never at the exact plot.
- The `/search` page is `noindex` and blocked in `robots.txt`.
- **Compare.** The scales button on a project card or project page adds it to a comparison (up to 3, kept in the visitor's browser, no account). A bar then follows the visitor to `/compare?p=slug-a,slug-b`, which shows the projects side by side and can be shared as a link. Rows that no chosen project has data for are left out. The page is `noindex`.

## Where data lives

- `data/seed/projects.json` holds the starting catalogue (29 projects from the 31 websites supplied; two pairs of domains were the same project). `data/seed/listings.json` starts empty.
- The first time something is saved (an admin change or a visitor's enquiry), the site writes its own copy to `BAINAMA_DATA_DIR` (`projects.json`, `listings.json`, `leads.json`, `settings.json`) and reads from there afterwards. The seed files are not changed.
- Uploaded images are resized and converted to WebP and, with PDF brochures, saved under `BAINAMA_DATA_DIR/media/`. They are served from `/media/...`.
- Project images taken from the project websites are in `public/projects/<slug>/`.
- Area, hub and guide text is in `data/content/`.

This is file storage for **one server with a persistent disk** (a VPS, or a container with a mounted volume). It will lose data on hosts whose filesystem is temporary or read-only, and it is not safe to run several instances at once. Back up `BAINAMA_DATA_DIR` regularly. Move to a database before scaling out.

Run `npm run build` with the same `BAINAMA_DATA_DIR` as the live site. Pages prerendered without it start from the seed data; they catch up within 10 minutes, or at once on the next admin save.

## Before launch

1. Fill in **Admin → Settings**: phone, WhatsApp, email, office address, map search, UP RERA agent registration number and named advisors. Until then the site hides these rather than showing placeholders.
2. Check each project in **Admin → Projects** against the developer's latest price list and RERA records. Prices, possession dates and figures were taken from the project websites and are shown "as of 4 Dec 2026"; update the date when you re-check a price.
3. Confirm you are allowed to use each developer's images, logos and brochures, or replace them in the admin.
4. Have the privacy policy (`/privacy`) reviewed for your business.
5. Set `NEXT_PUBLIC_SITE_URL` and submit `/sitemap.xml` in Google Search Console.

### Gates, not dates

Some planned pages only make sense once there is stock to show (for example an area page needs at least three live listings or projects). Until a page's gate is met it still works for visitors but is marked `noindex` and left out of the sitemap. **Admin → Site plan** shows every planned page, its gate and whether it is live.

### Leased or sold listings

Changing a listing's status to Leased or Sold keeps its page up with a notice for 30 days, then the page redirects to its area (or hub). Delete a listing only if it should disappear at once. Listing numbers are never reused.

## Notes on the project data

Some project websites published little or inconsistent information. These need a check before launch:

- **Trecento by Gaurs**: no genuine project images were available (the site showed another project's plans), so it uses representative images.
- **CRC Peridona**: stock images, conflicting unit sizes and a tentative price.
- **Jaypee Greens**: little published data; the status is inferred and the RERA number (UPRERAPRJ5742) is in the RERA note only.
- **The Legacy by Gaurs** and **NorthWind Sanctuary**: no published status or price.
- **Godrej DMIC**: no floor plans; RERA registration "under process".
- **Prestige, Sector 150 Noida**: indicative figures; RERA applied for.
- **Lodha Avalon**: transaction values come from press reports.
- **Kolte Patil The Reserve**: unusual MahaRERA number format and small source images.
- **Konnark Estates**: thin data; the main image is from Konnark High Castle.
- **DTC Embassy Villas**: the website gives conflicting villa counts.
- **The Ridge, Mashobra (HoABL)** (registered as Bohemian Chateaus) and **Century Blue Moon** (registered as Century Astoria): the RERA registration name differs from the marketing name.

Images marked "Representative image" on the site are not of the project itself.

### Map pins to check

The starting map pins are at locality level. Most come from OpenStreetMap; these were placed by hand because the locality was not found there, so check them in Admin → Projects before launch: **Embassy Riverine Villas** (Tharahunise), **Godrej DMIC** (Ghodi Bachheda), **Konnark Estates** and **Konnark High Castle** (shown at Panvel town, not Giravale), **MyBestHome Dehradun villa** (Bhagwantpur), **NorthWind Sector 22D**, **Purva Orient Grand** (Sudhama Nagar) and **Vinayak 21 Acres** (New Town Action Area III). The five Jaypee Greens projects share one pin at the township.
