# Bainama

A Next.js marketplace for new residential projects and commercial property in Noida, Greater Noida and along the Yamuna Expressway, with an admin area to add, edit and delete projects and listings.

- **Search** (`/search`): ask for what you need in English, Hindi or Hinglish, typed or spoken ("Noida mein 3 BHK, 3 crore tak"). AI reads the question, the results are ranked and shown on a map.
- **Home page**: the search box, featured projects, commercial property types, live listings (once there are some), upcoming launches, developers and guides.
- **Project pages** (`/projects/<slug>`): gallery, overview, price list, floor plans, amenities, location, RERA, developer, FAQs, EMI calculator and an enquiry form.
- **Listings by structure** (`/listings`, `/listings/commercial`, `/listings/industrial`, `/listings/warehouse`, `/listings/preleased`): choose a city or location, then Buy or Rent / Lease, then a type. See [Listing structure](#listing-structure).
- **Commercial hubs** (`/commercial-property`, `/factories`, `/warehouses`, `/plots`, `/homes`) and their spoke pages, **area pages** (`/areas/<area>`), **guides** (`/guides/<topic>`), **developers**, **upcoming projects**, single **listings** (`/listing/<id>-<type>-<area>`) and the trust pages (about, how we verify, contact, list your property, privacy).
- **Admin** (`/admin`): projects, listings (commercial, industrial, warehouse, preleased, and resale homes and land), image and brochure uploads (to Amazon S3), enquiries (with CSV export), site settings and the site plan.

The page list, URLs, keywords and launch gates come from the site structure plan (`lib/site-plan.js`, `data/content/*.js`).

## Run locally

Requires Node.js 20.9 or newer and a MongoDB database (local, or a free Atlas cluster) for listings.

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run hash-password
```

Paste the two lines it prints into `.env.local`, set `BAINAMA_ADMIN_EMAIL` and `MONGODB_URI`, then start the app:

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
| `NEXT_PUBLIC_SITE_URL` | Yes (production) | Public address, e.g. `https://bainama.in`. Used for canonical links, the sitemap, social previews and the admin same-origin check. Read at **build** time. |
| `BAINAMA_ADMIN_EMAIL` | Yes | Email used to sign in to `/admin`. |
| `BAINAMA_ADMIN_PASSWORD_HASH` | Yes (production) | scrypt hash of the admin password, from `npm run hash-password`. |
| `BAINAMA_ADMIN_SESSION_SECRET` | Yes (production) | 32+ random characters that sign the admin session cookie. `npm run hash-password` prints one. Changing it signs everyone out. |
| `BAINAMA_ADMIN_PASSWORD` | No | Plain-text password, accepted instead of the hash for local development only. Do not use it on a server. |
| `BAINAMA_COOKIE_SECURE` | No | `true`/`false` forces the session cookie's `Secure` flag. By default it follows `X-Forwarded-Proto`, so sign-in works over https behind nginx and over plain http while testing. |
| `MONGODB_URI` | Yes | MongoDB connection string. Properties (listings) are stored here. Needed during `npm run build` as well. |
| `MONGODB_DB` | No | Database name, when the URI does not include one. |
| `S3_BUCKET` | Production | Turns on Amazon S3 for image and PDF uploads. Empty = uploads are saved on the server's disk. |
| `AWS_REGION` | With S3 | Bucket region, e.g. `ap-south-1`. |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | With S3 | An IAM user allowed only `s3:PutObject` on the bucket. Leave both empty to use an EC2 instance role. |
| `S3_PUBLIC_URL` | With S3 | Where browsers load files from: a CloudFront domain, or `https://<bucket>.s3.<region>.amazonaws.com`. |
| `S3_KEY_PREFIX` | No | Folder inside the bucket. Defaults to `media`. |
| `S3_ENDPOINT` | No | Only for S3-compatible stores (Cloudflare R2, MinIO). |
| `BAINAMA_DATA_DIR` | Recommended | Folder for projects, enquiries, settings and (without S3) uploads. Defaults to `./storage`. Point it at a persistent folder in production. |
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
- **Enquiry popup.** `components/site/EnquiryPopup.js` opens an enquiry form on every public page after 5 seconds, and again 5 seconds after it is closed, until the visitor sends an enquiry with any form on the site (remembered in their browser). It waits while someone is typing in a field or has the menu or photo viewer open. It posts to the leads API in `lib/api.js`, not to `/api/leads`, so popup enquiries do not appear in Admin → Enquiries.

## Where data lives

- **Properties (listings)** are in **MongoDB**, in the `properties` collection, defined in `models/Property.js` (the page and admin code use the flat shape from `lib/property-mapper.js`). Public listing numbers come from a `counters` document, so a number is never reused.
- **Images and PDF brochures** uploaded in the admin go to **Amazon S3** when `S3_BUCKET` is set (resized to WebP, at most 2000 px, metadata stripped) and the database stores their public URL. Without S3 they are saved under `BAINAMA_DATA_DIR/media/` and served from `/media/...`. Uploads that are already stored under `/media/` keep working after you switch to S3.
- **Projects, enquiries (leads) and site settings** are still JSON files: the first time something is saved the site writes `projects.json`, `leads.json` and `settings.json` to `BAINAMA_DATA_DIR` and reads from there afterwards. `data/seed/projects.json` is the starting catalogue (29 projects from the 31 websites supplied; two pairs of domains were the same project) and is never changed. Back up `BAINAMA_DATA_DIR` regularly.
- Project images taken from the project websites are in `public/projects/<slug>/`. Area, hub and guide text is in `data/content/`.

Run **one** server process (the JSON files and the sign-in throttling are per process). Run `npm run build` with the same environment as the live site, with MongoDB running: pages are generated from it, and they refresh within 10 minutes, or at once on the next admin save.

### Listing structure

Listings are filed the way a buyer looks for them: **City / Location → segment → Buy or Rent / Lease → type**.

| Segment | Offered for | Type options on its page | Other kinds, listed under "All" |
| --- | --- | --- | --- |
| Commercial (`/listings/commercial`) | Buy, Rent / Lease | Office, Retail, Shop, Showroom, IT / ITES | commercial building, commercial plot, coworking, hospital / clinic, institutional |
| Industrial (`/listings/industrial`) | Buy, Rent / Lease | Factory, Plot, Shed, Office Building, Industrial Building | |
| Warehouse (`/listings/warehouse`) | Buy, Rent / Lease | none | cold storage |
| Preleased (`/listings/preleased`) | Buy only | Office, Retail, Warehouse | any other let property, e.g. an industrial building or shed |
| Residential, Land and farm houses | Buy, Rent / Lease | no page of their own: they appear in search, on area pages and on `/homes` and `/plots` | |

- A listing's segment is never typed in. It follows from its type and deal (`segmentOf` in `lib/listing-schema.js`): anything sold with a tenant in place is Preleased, whatever kind of building it is. On the Preleased page an IT / ITES floor, a coworking floor and an office building count as Office, a shop or showroom as Retail, and a cold storage as Warehouse.
- The segments, their types and the cities (`LISTING_CITIES`: Noida, Greater Noida, Yamuna Expressway, Dadri, Ghaziabad, Faridabad) are in `lib/listing-schema.js`; the words on each segment page are in `data/content/segments.js`. The pages hold no listings themselves: every list, count and filter option is worked out from the listings in MongoDB (`lib/listing-browse.js`).
- **Admin → Listings → New listing** asks the same three questions first (segment, Buy or Rent / Lease, type) and then shows only the fields that apply. A commercial, industrial, warehouse or preleased listing has no brochure, RERA number or home details; a rent can be entered per month, per sq ft, or both; a preleased listing records the tenant's rent and lease term, and the form works out the yield. Only the city and one size (plot or built-up area) are required. A fact left empty is not shown on the listing.
- **Date verified** is empty until the team has visited and checked a property. A listing without it shows no "Verified" line, and its page says that our team has not visited the property yet.
- Status can be Draft (hidden), Live, Leased or Sold.

### Importing listings in bulk

Listings that arrive as a sheet with photos are imported from a **bundle**: a folder under `data/import/` with a `listings.json` (the listings, each with its reference code, fields and photo file names) and a `photos/` folder.

```bash
npm run import:listings -- --dry-run
```

checks every listing and photo and writes nothing.

```bash
npm run import:listings
```

adds the listings to MongoDB and their photos to the image storage (Amazon S3 when `S3_BUCKET` is set, else `BAINAMA_DATA_DIR/media/`). It uses the same `.env` files as the site, so run it on the server. Add a bundle's folder name to import only that one.

- **It is safe to run again.** Each listing is imported once, tracked by bundle and reference code in the `importrecords` collection. Later edits, a changed status or a deletion in the admin are never undone by another run. To import a listing afresh, delete the listing in the admin and its record in `importrecords`.
- A listing that already exists with the same reference code is kept and not copied. Run one import at a time.
- **A bundle can be issued again.** Give its `listings.json` a higher `"revision"` (a whole number; a bundle without one is revision 1) and the next run brings the listings it imported earlier up to date, once. A listing nobody has changed since the import becomes what the bundle now says, photos included. A listing the team has edited keeps everything: only descriptive fields that are still empty (description, amenities, landmark, furnishing, facing, floor, road width, Fire NOC, a preleased listing's tenant, lease term and rent escalation, and the like) are filled in, and it gets the photos only if it has none; its price, size, status and dates are never touched. A deleted listing stays deleted. Listings the bundle adds are created as usual.
- Imported listings show on the site within 10 minutes. The page of a listing that a newer revision updated can keep its earlier text and photos for up to an hour, if someone opened it just before the import reached it.
- **The deploy runs it for you**: `.github/workflows/production.yaml` runs the import after the site has restarted. On later deploys it finds everything already imported and takes a second or two. If it fails, the deploy still succeeds and the log says to run the command on the server.
- **The import never deletes a file from the image storage.** A photo that a newer revision takes off a listing is no longer shown on the site, but its file stays in the storage until someone removes it there.
- The site never reads `data/import/` when it serves a page. Once a bundle has been imported on the live server, its folder can be deleted from the repository.

The bundles in the repository (830 listings, 1,877 photo files, about 224 MB):

| Bundle | Listings | Notes |
| --- | --- | --- |
| `commercial` (revision 2) | 134: 41 for sale, 93 for rent or lease | Revision 2 added the rent and lease listings and gave all 134 a description, amenities and full-size photos. 15 rent listings have no photo yet. H-037 and H-038 are added as hidden drafts: their size or rent in the source cannot be right |
| `industrial` (revision 2) | 452: 292 for sale, 160 for rent or lease | Revision 2 added 180 listings and gave the 272 earlier ones a description, amenities and the details the source states: covered area, furnishing, facing, road width, Fire NOC, power load, clear height, loading docks, possession. It also takes 30 pictures off 29 earlier listings (see below). 17 have no photo: H-022, H-070, A-035, A-037, A-039, A-042 among the new ones, and H-101, H-102, H-104, H-105, R-405, R-407, R-410, R-411, T-3026, T-3030, T-3035 among the earlier ones |
| `warehouse` (revision 2) | 37: 7 for sale, 30 for rent or lease | Revision 2 gave all 37 a description, amenities and the details the source states: covered area, clear height, power load, loading docks, road width. It also takes 2 pictures off 2 listings (see below) |
| `preleased` (revision 2) | 207, for sale with a tenant in place | Revision 2 added 81 listings and gave the 126 earlier ones a description, amenities and lease details. It also takes 10 pictures off 11 earlier listings (see below). 2 have no photo (T-3086, R-401) |

What the import does not do, on purpose:

- It sets **no verification date**: none was in the source. It sets a possession status only where the source states one (`industrial`: 64 ready to move, 1 under construction; `warehouse`: 2 ready to move). Set the rest in the admin as each property is checked.
- It does not publish 123 photos. 94 carry another company's logo, another website's watermark, a stock site's preview mark or a credit line naming other firms. 2 carry a photographer's copyright notice and 10 name a photographer or a stock agency as their author in the file's own data. 6 show phone numbers (in one case also an e-mail address) on boards or posters at the property, 3 are screen captures with another app's buttons or icon over them, and 2 have had a mark painted over or been redrawn without it. 6 do not show the property: the cover of H-099 looks computer-generated and two others are the furnished office of H-092; the gate in H-022's picture belongs to a plot in a Noida sector, not the Greater Noida plot of that listing; the only picture of R-405 is the inside of a cattle shed and that of T-3035 is a rendering with Portuguese shop signs. Each one is named, with the reason, under `photosHeldBack` in the bundle's `listings.json`. Within a bundle a picture is held back wherever it appears, so revision 2 of `preleased` takes 10 pictures off 11 listings that were already on the site, revision 2 of `warehouse` takes 2 off 2 (Y-100, V-294) and revision 2 of `industrial` takes 30 off 29, among them the pictures of T-3030, V-072 and V-086 that `preleased` had held. Two pictures that `industrial` now holds are still shown by `preleased` listings (the third picture of V-076 and the second of V-266): they come off when that bundle is issued again, or can be removed in the admin now.
- Sizes are kept in the unit they were given in: sq m as the plot area, sq ft as the built-up area. A rent quoted per sq ft is stored as that rate, not multiplied into a monthly total.
- Where the source contradicts itself on the rent, the listing shows "Rent on request" (H-099, H-100, P-001 in `commercial`) until the figure is confirmed and entered in the admin.
- In `preleased`, the price and the rental income are the figures the source filed for the listing. Where its own details quote another figure, the listing's price note names it (X-038, V-001, H-116, T-3036, T-3047, T-3057). X-022 is the one exception: its rental income is the ₹5 lakh a month its tenant pays now, not the ₹6 lakh the source filed, which it expects once the upper floors are let. Where the source calls the rent "upcoming" or "expected" (73 listings), or states it including GST (J-040, J-047), the price note says so. Confirm these with the owner and correct them in the admin.
- Descriptions are the source's own text with its links, its notes to its own editors and the passages about the source firm taken out. In `preleased`, "assured" and "guaranteed" in front of income or returns are dropped (17 listings), and 17 sections that forecast rents, land values or returns for the years ahead are left out, with one unsourced market-price forecast (J-007). They are stored as plain text in the form the admin's description box takes: an empty line between paragraphs, `## ` in front of a sub-heading, `- ` in front of a list item (`lib/listing-text.js`).
- In `warehouse`, a detail has its own field only where the source gives one plain figure: the clear height (given in feet, stored in metres and shown as "Floor height"), the power load in kVA, the road width in metres, the number of docks. A range, a figure in another unit or one the source itself says to verify stays in the description: the power of V-310, T-001, Y-132, Y-100 and V-095, the road width of V-296, the height of V-245. V-294 and V-293 give their covered area in two parts with no total, so they show the plot only. "Ready to move" is set only where the source says the space can be occupied at once (V-128, V-129). V-301's opening sentence gave its covered area as 22,000 sq ft and its own details as 23,000: the listing shows the 23,000 and the sentence no longer repeats a figure. Confirm it with the owner.
- In `industrial`, a detail has its own field only where the source gives one plain figure or statement: covered area, furnishing (unfurnished 71, fully furnished 25, semi-furnished 6), facing, road width, Fire NOC (yes, 85 listings), power load in kVA, the clear height (given in feet, stored in metres: 11 listings), loading docks (14) and possession (65). What stays only in the description: the power of the 98 listings that do not give one kVA figure; the road width of H-139, H-022 and Y-032 (stated two ways) and of V-275, V-271, V-265, J-018, V-287, Y-075, X-006 and X-004 (not one figure); the height of V-242, V-241, V-240, V-239 and V-159 (a range); the furnishing of H-121 and H-104 (stated two ways); the covered area of H-012 and H-108 (given in parts). Claims about the title are left out in 13 places, three sections that forecast future prices or returns are left out, and so is S-001's line on how much of the price is paid on the books. H-129's text was the source's general sales copy, so it shows a short feature list instead. Where the source's own details quote another figure the price note says so (Y-104: ₹15 crore; X-027: a rent of ₹4.50 lakh a month; Y-080: maintenance of ₹10 per sq ft on top of the rent, with the rent stored as ₹60 per sq ft). X-050, X-048 and X-047 give their rent as a bare small number, read as a rate per sq ft. The types of H-022 and H-024 are set by hand to industrial plot, T-3098 has no locality, P-03 gives its plot as 9,135 in the field and 9,132 in its text, and Y-106's covered area is out of proportion to its plot. Check these in the admin.
- Plot numbers that the source printed in three descriptions (V-228, V-229, V-278) are kept in the listing's full address, which only the team sees, and are left out of the public text.

### Importing projects in bulk

New projects that arrive as a data export are imported from a **project bundle**: a folder under `data/import-projects/` with a `projects.json` holding each project's fields (the same fields as Admin → Projects) and, for every image and brochure, its source address and SHA-256.

```bash
npm run import:projects -- --dry-run
```

checks every project and writes nothing.

```bash
npm run import:projects
```

fetches each file from its source address, checks it against its SHA-256, turns images into WebP (at most 2000 px, like an admin upload) and saves them to the image storage (Amazon S3 when `S3_BUCKET` is set, else `BAINAMA_DATA_DIR/media/`). It then adds the projects to `BAINAMA_DATA_DIR/projects.json`, 10 at a time. Run it on the server, with the site's `.env` files.

- **It is safe to run again.** Each project is imported once, tracked by bundle and source reference in `BAINAMA_DATA_DIR/project-imports.json`. Later edits or a deletion in the admin are never undone. A project whose URL is already taken is left out. If a file cannot be fetched, the picture is left out; if the main image cannot be fetched, the project is left out and the next run tries it again.
- **The deploy runs it for you**, after the listing import. The first run of a bundle takes about 10 minutes; later runs take a second.
- Avoid saving projects in the admin while the first run of a bundle is going.

The bundle in the repository:

| Bundle | Projects | Notes |
| --- | --- | --- |
| `ncr-propertypistol` | 244 new residential projects: Gurugram 159, Noida 31, Greater Noida 22, Greater Noida West 13, Delhi 11, Ghaziabad 4, Yamuna Expressway 4 | Taken from PropertyPistol's project pages on 19 Dec 2026, with 1,054 images and 4 brochures. Prices are as shown there on that date; 27 show "Price on request". The summary is written from the facts; PropertyPistol's own text is not used. Trecento Residencies by Gaurs is left out (already in the catalogue). Birla Navya's 3 BHK price is left out: the source gives one unit at ₹63 Cr. 44 projects have one picture only. Three under-construction projects have a possession date that has passed (PP-21964, PP-21948, PP-5148). Confirm you may use the images before relying on them. |

## Deploy on a VPS

These steps assume Ubuntu 22.04 or newer with a domain (`bainama.in`) pointing at the server.

1. **Install the basics**: Node.js 20.9+ (22 LTS is fine), nginx, certbot, pm2 (`npm i -g pm2`), and MongoDB, or use a free MongoDB Atlas cluster instead (allow the VPS's IP address in Atlas → Network Access).
2. **MongoDB on the same VPS** (skip for Atlas): install MongoDB Community, then create a user for the app:
   ```bash
   mongosh --eval 'db.getSiblingDB("bainama").createUser({user:"bainama",pwd:"CHOOSE-A-LONG-PASSWORD",roles:[{role:"readWrite",db:"bainama"}]})'
   ```
   Turn on `security.authorization: enabled` in `/etc/mongod.conf` and keep `bindIp: 127.0.0.1`. The connection string is then `mongodb://bainama:CHOOSE-A-LONG-PASSWORD@127.0.0.1:27017/bainama?authSource=bainama`.
3. **S3 bucket for images**:
   - Create a bucket in your region (for example `bainama-media`, `ap-south-1`). Under *Permissions → Block public access* allow public bucket policies, then add this bucket policy so browsers can read the uploaded files:
     ```json
     {"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":"*","Action":"s3:GetObject","Resource":"arn:aws:s3:::bainama-media/media/*"}]}
     ```
   - Create an IAM user for the site with only this policy, and create an access key for it:
     ```json
     {"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":"s3:PutObject","Resource":"arn:aws:s3:::bainama-media/media/*"}]}
     ```
   - Optional but recommended: put CloudFront in front of the bucket and use its domain as `S3_PUBLIC_URL`.
4. **Get the code and settings on the server**:
   ```bash
   sudo mkdir -p /var/www/bainama /var/lib/bainama && sudo chown -R $USER /var/www/bainama /var/lib/bainama
   git clone <your repository> /var/www/bainama && cd /var/www/bainama
   cp .env.example .env.production
   npm run hash-password
   ```
   Paste the two lines `hash-password` prints, and fill in `MONGODB_URI`, `S3_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `S3_PUBLIC_URL` and `NEXT_PUBLIC_SITE_URL=https://bainama.in` in `.env.production`. Restrict the file with `chmod 600 .env.production`.
5. **Build and start**:
   ```bash
   npm ci && npm run build
   pm2 start deploy/ecosystem.config.cjs && pm2 save && pm2 startup
   ```
6. **nginx and https**: copy `deploy/nginx-bainama.conf` to `/etc/nginx/sites-available/bainama.in`, link it into `sites-enabled`, run `certbot --nginx -d bainama.in -d www.bainama.in`, then `nginx -t && systemctl reload nginx`. The file passes the `Host` and `X-Forwarded-*` headers the admin sign-in relies on and raises the upload limit to 12 MB.
7. **Check**: open `https://bainama.in/admin`, sign in with `BAINAMA_ADMIN_EMAIL` and your password, add a listing with a photo, and confirm the photo's address starts with your `S3_PUBLIC_URL`.

To update later: `git pull && npm ci && npm run build && pm2 restart bainama`.

**If sign-in fails**: "Admin sign-in is not set up" means one of the three `BAINAMA_ADMIN_*` values is missing in the environment the server started with (restart pm2 after editing the file). "Cross-site request blocked" means nginx is not passing `Host` / `X-Forwarded-Host`, or `NEXT_PUBLIC_SITE_URL` does not match the address you browse to. Being sent back to the login page after a correct password usually means the cookie was refused: check that nginx sends `X-Forwarded-Proto` or set `BAINAMA_COOKIE_SECURE`.

## Before launch

1. Fill in **Admin → Settings**: phone, WhatsApp, email, office address, map search, UP RERA agent registration number and named advisors. Until then the site hides these rather than showing placeholders.
2. Check each project in **Admin → Projects** against the developer's latest price list and RERA records. Prices, possession dates and figures were taken from the project websites and are shown "as of 4 Dec 2026"; update the date when you re-check a price.
3. Confirm you are allowed to use each developer's images, logos and brochures, or replace them in the admin.
4. Have the privacy policy (`/privacy`) reviewed for your business.
5. Set `NEXT_PUBLIC_SITE_URL` and submit `/sitemap.xml` in Google Search Console.
6. **Imported listings** (see [Importing listings in bulk](#importing-listings-in-bulk)): confirm you may publish each listing and its photos, and that prices and availability are current. None of them carries a verification date, so the site does not say they were inspected: the pages promise a verified date only on a listing our team has visited. The home page goes back to "verified on the ground" by itself once every listing carries the date (`LISTING_PROMISE` in `app/(site)/page.js`, `listingsAllVerified` in `lib/listing-schema.js`), and a hub page does the same for its own listings. Record the date in the admin as each property is checked. The "Verified property" line under the logo (`components/site/Logo.js`) is fixed text and does not follow the data.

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
