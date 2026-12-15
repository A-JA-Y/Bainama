# Bainama

A Next.js marketplace for new residential projects and commercial property in Noida, Greater Noida and along the Yamuna Expressway, with an admin area to add, edit and delete projects and listings.

- **Search** (`/search`): ask for what you need in English, Hindi or Hinglish, typed or spoken ("Noida mein 3 BHK, 3 crore tak"). AI reads the question, the results are ranked and shown on a map.
- **Home page**: the search box, featured projects, commercial property types, live listings (once there are some), upcoming launches, developers and guides.
- **Project pages** (`/projects/<slug>`): gallery, overview, price list, floor plans, amenities, location, RERA, developer, FAQs, EMI calculator and an enquiry form.
- **Commercial hubs** (`/commercial-property`, `/factories`, `/warehouses`, `/plots`, `/homes`) and their spoke pages, **area pages** (`/areas/<area>`), **guides** (`/guides/<topic>`), **developers**, **upcoming projects**, single **listings** (`/listing/<id>-<type>-<area>`) and the trust pages (about, how we verify, contact, list your property, privacy).
- **Admin** (`/admin`): projects, properties (residential, commercial, industrial, land), image and brochure uploads (to Amazon S3), enquiries (with CSV export), site settings and the site plan.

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

## Where data lives

- **Properties (listings)** are in **MongoDB**, in the `properties` collection, defined in `models/Property.js` (the page and admin code use the flat shape from `lib/property-mapper.js`). Public listing numbers come from a `counters` document, so a number is never reused.
- **Images and PDF brochures** uploaded in the admin go to **Amazon S3** when `S3_BUCKET` is set (resized to WebP, at most 2000 px, metadata stripped) and the database stores their public URL. Without S3 they are saved under `BAINAMA_DATA_DIR/media/` and served from `/media/...`. Uploads that are already stored under `/media/` keep working after you switch to S3.
- **Projects, enquiries (leads) and site settings** are still JSON files: the first time something is saved the site writes `projects.json`, `leads.json` and `settings.json` to `BAINAMA_DATA_DIR` and reads from there afterwards. `data/seed/projects.json` is the starting catalogue (29 projects from the 31 websites supplied; two pairs of domains were the same project) and is never changed. Back up `BAINAMA_DATA_DIR` regularly.
- Project images taken from the project websites are in `public/projects/<slug>/`. Area, hub and guide text is in `data/content/`.

Run **one** server process (the JSON files and the sign-in throttling are per process). Run `npm run build` with the same environment as the live site, with MongoDB running: pages are generated from it, and they refresh within 10 minutes, or at once on the next admin save.

### Property types

Every property has a broad class (`propertyType`) and a specific type (`category`), both set in Admin → Listings:

| Class | Types |
| --- | --- |
| Residential | flat / apartment, builder floor, penthouse, studio, house / villa, residential plot |
| Commercial | office, IT / ITES, coworking, shop, showroom, commercial plot, hospital / clinic, institutional |
| Industrial | factory, warehouse, shed, industrial plot, cold storage |
| Others | agricultural land, farm house |

The list lives in `lib/listing-schema.js` (`LISTING_TYPES`). Beyond the original fields a property can now record: bedrooms, bathrooms, balconies, furnishing, facing, floor, parking, possession status and date, ownership, RERA number, road width, area in sq ft / sq yd / sq m / acre (always converted to sq m too), maintenance and security deposit, negotiable price, amenities, tags, a brochure PDF, a video link, a linked project, a pincode and a landmark. Status can be Draft (hidden), Live, Leased or Sold. Residential types appear in search and on area pages; the commercial hubs (`/factories`, `/warehouses`, …) list only their own types.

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
