# Bainama

A Next.js marketplace for new residential projects and commercial property in Noida, Greater Noida and along the Yamuna Expressway, with an admin area to add, edit and delete projects and listings.

- **Home page**: project search, featured projects, commercial property types, live listings (once there are some), upcoming launches, developers and guides.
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
| `BAINAMA_STAGING_PASSWORD` | No | When set, the whole site asks for this password (HTTP Basic auth, any username) and tells search engines not to index it. Use it on a staging copy. |

Admin sessions last 8 hours. Five failed sign-ins from one address pause sign-in from that address for 15 minutes, and 50 failed sign-ins from anywhere pause it for everyone for 15 minutes (people already signed in stay signed in).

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
