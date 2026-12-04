# Bainama

A Next.js real estate project marketplace with public project pages and a password-protected property manager.

## Run locally

```sh
npm install
cp .env.example .env.local
```

Set `BAINAMA_ADMIN_PASSWORD` in `.env.local` to a strong private password. Set `BAINAMA_ADMIN_SESSION_SECRET` to a separate long random value. Start the app with:

```sh
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to browse properties or `/admin` to sign in and add, edit, or delete them. The initial catalogue contains the 31 project websites provided for Bainama. Project imagery is illustrative; replace the image URL from the admin form with an image the project owner has authorized you to use.

Property changes are written to `data/properties.json`. This file-based storage is intended for a single-instance deployment with a persistent writable filesystem; use a database or persistent object store before deploying to an environment with ephemeral or read-only filesystems.

Run `npm run lint` and `npm run build` to validate the app.