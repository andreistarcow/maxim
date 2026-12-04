# Maxim Presnov portfolio

## Design

A digital contact sheet: Maxim’s name is the masthead; work is the content. Hanken Grotesk, near-white paper, black ink, blue links. A responsive two-column gallery becomes a single column on phones. No loading interstitial, no custom cursor, no heavy animation library.

The drawn direction is page-is-the-object, seed 597432480. The invitation geometry and tobacco palette conflict with a work-first recent-project grid: use a contact sheet with neutral paper so artwork keeps its own colors. No invented clients, achievements or testimonials. Demo projects are labeled and removable.

## Implementation plan

- [x] NestJS API: SQLite projects, profile, sessions, validated uploads and thumbnails. Cookie auth, origin checks, login throttling, password hashing. Test authorization, drafts, payload validation and upload safety.
- [x] Next.js public site: SSR work grid, category filters, project routes, metadata, accessible native dialog lightbox, responsive typography and image sizing.
- [x] React admin: login, project CRUD, drafts/publish, multi-image upload, captions, ordering, profile/contact editing. Screen logic in named hooks.
- [x] Verification: production builds, API integration tests, browser flow from login through upload/publish and deletion, desktop/tablet/mobile screenshots. Document setup and single-host deployment.

## Review focus

Expired sessions; invalid images; publishing empty projects; content persistence after restart; keyboard/touch dialogs; long titles and small widths; unpublished-image access; missing contact details.

## Research

https://dribbble.com/search/grid-portfolio — contact sheet and minimal grid references.
https://www.behance.net/gallery/248737817/PORTFOLIO-GRAPHIC-DESIGNER-3D-ARTIST-2026 — multidisciplinary project presentation (search listing accessible; detail page blocked).
https://www.awwwards.com/sites/gil-huybrecht — work-first portfolio reference (detail page blocked).
