# Maxim Presnov — Portfolio studio

A responsive, work-first portfolio with a Next.js public site, React admin, and NestJS API. No external CMS, database server, storage account, or animation framework is required.

## Run locally

Requires Node.js 22.16+ and npm.

```sh
npm ci
npm run setup
npm run demo
npm run dev
```

Open http://localhost:3000 and http://localhost:3000/admin.

`npm run setup` creates a protected, ignored `.env` with username `maxim` and a randomly generated password. Read that file locally to sign in. No shared or hardcoded password is included. The API hashes the password with scrypt on first startup. `npm run demo` is optional and creates nine clearly labeled sample projects; none represents Maxim’s actual professional work.

## Images and thumbnails

- Upload up to 30 full images per project, 20 MB and 80 megapixels per file.
- Supported: JPEG, PNG, WebP, AVIF, GIF. Animated GIF originals remain animated; generated thumbnails use the first frame.
- The original upload is preserved byte-for-byte, including original dimensions and metadata. No crop or recompression is applied to the full-image file.
- An automatic 1400 × 1050 WebP thumbnail uses subject-aware cropping.
- **Adjust crop** provides a live 4:3 crop preview with horizontal and vertical positioning. **Use automatic crop** resets it.
- **Custom thumbnail** accepts a separate image and uses the original file exactly as uploaded. It fits inside the grid without cropping or stretching, so unusual aspect ratios have surrounding space.
- The first project image is the cover. Move images with the up/down controls.
- Image descriptions provide accessible alt text and visible project captions.
- Full images have a keyboard-accessible dialog viewer with zoom, previous/next, original-file access, and Escape-to-close.
- Thumbnail changes are applied immediately to that image. Project text, ordering, and publication changes apply when saved.

## Admin

Create projects, save private drafts, publish, edit, delete, arrange images, and edit the homepage/profile/contact/social details. Published projects require a title, URL, summary, story, and image. Draft projects and their uploaded files cannot be accessed publicly. Original files remain on disk after project deletion for recovery; public access is revoked. Remove unreferenced files during planned storage maintenance if needed.

Sessions use an HTTP-only, SameSite=Strict cookie and expire after eight hours. Mutations require the expected request header and origin. Login attempts are throttled, session tokens are hashed in SQLite, and logout revokes the server-side session.

To rotate credentials, change the relevant values in `.env`, then run:

```sh
npm run reset-admin
```

This also invalidates existing sessions. In the production container, use `node apps/api/dist/reset-admin.js` after updating its environment.

## Production

```sh
npm run build
npm start
```

Next.js listens on port 3000. NestJS listens only on 127.0.0.1:4000 by default; Next.js proxies `/api` on the same origin. Set `APP_ORIGIN` to the exact public HTTPS origin before building and starting. HTTPS enables secure session cookies. Put a TLS reverse proxy in front of port 3000 with a request-body limit of at least 25 MB. Keep port 4000 private. In a reverse proxy, preserve the original `Origin` header.

Optional single-container deployment:

```sh
docker compose up --build -d
```

The named `portfolio-data` volume persists the SQLite database and uploads. The container starts with no demo records. The live preview runs on the VPS at [`/maxim`](https://vps-66990e80.vps.ovh.net/maxim).

Build with `docker build --build-arg NEXT_PUBLIC_BASE_PATH=/maxim .` for the VPS route. Configure `APP_ORIGIN` with the HTTPS origin without `/maxim` and forward `/maxim` to Next.js without stripping the prefix.

For a different host arrangement, set `API_URL` for Next.js and `API_HOST`/`API_PORT` for NestJS, then rebuild. A single persistent Node host is the intended deployment; ephemeral/serverless filesystems are unsuitable for this SQLite/local-upload configuration. Back up `data/` (or the Docker volume) while the app is stopped to obtain a consistent database-plus-files snapshot. Never commit `.env` or `data/`.

## Before sending to employers

1. Replace or delete every demo project.
2. Add Maxim’s real email, biography, availability, and social links under **Profile & contact**.
3. For each case study, describe the brief, Maxim’s contribution, process, and finished result. Add actual images and close-ups.
4. Configure the production origin and HTTPS, then verify the published pages and contact link.

## Checks

```sh
npm run typecheck
npm test
npm run build
```

The API integration suite uses a temporary database and tests authorization, origin protection, authentication, invalid/oversized images, original-file preservation, automatic/manual crops, custom thumbnails, draft privacy, validation, publication, restart persistence, unpublishing, deletion, logout, and login throttling.

## Structure

- `apps/web`: Next.js App Router, React public interactions and admin, self-hosted Hanken Grotesk, CSS design tokens.
- `apps/api`: NestJS, SQLite, scrypt sessions, Zod validation, Sharp preview generation.
- `scripts/artwork.mjs`: original procedural demo art; no third-party portfolio artwork is copied.
- `data/`: ignored runtime database and image files.
- `docs/implementation.md`: direction, reference research, and build plan.

All React screen behavior lives in named hooks alongside its feature components. Public content is server-rendered, images are lazy-loaded below the fold, and no external fonts or third-party tracking scripts are used.

## English and Russian

English uses the original URLs. Russian uses `/ru` before the page path (after the configured deployment prefix, if present). The language switch links to the same page in the other language. Public pages expose locale-specific metadata and alternate URLs.

Interface messages live in `apps/web/messages/en.json` and `apps/web/messages/ru.json`. Both catalogs use the same keys and ICU plural rules where needed. Next.js server pages and React client components share these catalogs through `next-intl`.

Use **Russian content** in the project or profile editor to enter translations. Each image also supports a Russian description. Empty Russian fields use the matching English text. The languages share project URLs, images, publication status, and admin sessions.

To translate existing bundled demos and the untouched starter profile without recreating deleted samples, run `node apps/api/dist/seed.js --translate-existing` after building, with the same data directory as the application.
