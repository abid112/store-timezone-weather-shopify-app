# Shopify Weather & Time Widget — PRD

## Overview

Build a Shopify App that provides a configurable Weather & Time widget merchants can add to their storefront using **Theme App Extension -> App Blocks**. The app admin UI (embedded in Shopify Admin) must follow **Shopify Polaris Web Components** for look & accessibility.

## Goals

* Merchants can create multiple widgets (each with timezone & location) from the app UI.
* Widgets are added to the storefront via **App Blocks** (theme app extension) — no theme code edits required.
* App follows Polaris Web Components design language for all admin UI and settings.
* Support adding widgets to pages, products, or sections and configuring display options (units, theme, show/hide forecast, update frequency).
* Host app on **Replit** during development (vibe-coding friendly).

## Success metrics

* App block renders within 2s on standard theme pages.
* Admin UI score passes basic accessibility checks (ARIA for interactive controls).
* Merchant can create a widget and place it on a theme within 3 clicks after install.

---

## User stories

1. As a merchant, I can create a `New Widget` and select a timezone, city (or geo coords), temperature unit (C/°F), and a style preset.
2. As a merchant, I can add the widget to the theme via the Theme Editor (App blocks) and position it inside any compatible section.
3. As a merchant, I can edit a widget and changes reflect on the storefront without modifying theme code.
4. As an admin user, I see consistent Polaris-styled UI in the app embedded admin panel.

---

## Features & Requirements

### Core

* App Admin (embedded): list widgets, create/edit/delete widgets, preview.
* Theme App Extension: app block that renders widget on storefront and exposes block settings (which widget to show, visibility rules).
* Backend: Node.js server (Express/Remix) to store widget configs, provide API for theme extension to fetch rendered content.
* Optional: App proxy or CDN for serving widget assets and icons.

### Settings per widget

* Widget name
* Timezone (IANA e.g. `Asia/Dhaka`) — support select or free-text validated against timezone list
* Location: city name or lat/lon
* Temperature unit (C/F)
* Show forecast (on/off) and how many days
* Visual theme/preset (compact, card, minimal)
* Refresh interval (client-side)

### Polaris

* Use Polaris Web Components for all admin controls: `<pwc-select>`, `<pwc-text-field>`, `<pwc-button>`, `<pwc-card>`, etc.
* Follow Polaris spacing, tokens, icons, and accessibility guidance.

---

## Technical architecture

* **Frontend (Admin / Embedded App)**: React (or Vanilla) + Polaris Web Components (web components can be used with any framework).
* **Backend**: Node.js + Express (or Remix) + lightweight DB (SQLite / Replit DB / Postgres on production).
* **Theme App Extension**: built using Shopify CLI; app block outputs a small wrapper `div` with `shopify-block` class. The app block will either:

  * render server-side HTML via the app proxy, or
  * inject a small JS snippet that fetches widget data from the app backend and renders client-side (recommended for dynamic time display).
* **Auth**: OAuth via Shopify (API key & secret from Partners dashboard). Use required API scopes (see `Access scopes` doc) — `read_themes` is enough for most theme app extension workflows; do **not** request restricted `write_themes` unless you have an explicit need and Shopify approval.

---

## Scopes & Permissions (high level)

* Request only the scopes you need. Theme App Extensions avoid most theme-editing scopes.
* Common scopes: `read_products` (if using product context), `read_themes` (to read theme metadata), `offline_access` (for admin backend operations), Admin API scopes for app settings.

---

## Replit (dev) setup

1. Create a new Replit project (Node.js). Use Replit's AI-assisted "vibe coding" tools if desired.
2. Install Shopify CLI locally or use the Shopify CLI inside Replit (may require `ngrok` style public tunnel). Alternatively run the app in Replit and set the app URL in Partners to your Replit URL; set redirect URIs accordingly.
3. Use environmental variables for `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SCOPES`, and `HOST`.
4. Use `@shopify/shopify-api` + OAuth flow for authentication.

---

## Developer workflow (high-level)

1. Create app in Partners dashboard. Copy API key/secret.
2. Scaffold app with Shopify CLI (`shopify app create node` or `shopify app create` of your chosen stack).
3. Add a theme app extension: `shopify extension create --type=theme`.
4. Develop app blocks (block schema + renderer Liquid / JS snippet). Use `shopify extension serve` to iterate.
5. Implement Polaris-based embedded admin UI.
6. Test install on a development store: install app via Partners (create dev store if not available).
7. Prepare for App Store submission if you plan public distribution.

---

## Acceptance criteria

* App block selectable in the theme editor and configurable through block settings.
* Time updates in real-time client-side (no hard refresh required).
* Admin UI uses Polaris components and passes a quick accessibility checklist.

---

## Risks & Mitigations

* **Theme compatibility**: some themes may not support app blocks in certain sections; document recommended sections and test on Dawn.
* **API rate limits**: cache weather API responses server-side and respect API limits.
* **Security**: avoid embedding secrets into theme; fetch dynamic data from the app backend; use signed requests where needed.

---

## To Do / Done checklist

### To Do

* [ ] Test on a development store with real Shopify credentials
* [ ] Replace mock weather API with real provider (OpenWeatherMap/WeatherAPI)
* [ ] Accessibility review and ARIA labels validation
* [ ] Performance tuning and optimization
* [ ] Add app uninstall webhook handler
* [ ] Prepare for App Store submission

### Done

* [x] Create app structure on Replit
* [x] Set up PostgreSQL database schema (shops, widgets tables)
* [x] Implement Shopify OAuth flow with @shopify/shopify-api
* [x] Build admin UI using Shopify Polaris React components
* [x] Implement backend endpoints for widget CRUD operations
* [x] Create theme app extension files (Liquid block schema)
* [x] Implement client-side widget renderer (snippet.js)
* [x] Add weather service with caching (10-min TTL)
* [x] Configure environment variables setup (.env.example)
* [x] Fix OAuth redirect flow (skip install page for authenticated shops)
* [x] Create comprehensive README with setup instructions

---

## Notes & References

* Polaris Web Components — [https://shopify.dev/docs/api/app-home/polaris-web-components](https://shopify.dev/docs/api/app-home/polaris-web-components)
* Theme App Extensions & App blocks — [https://shopify.dev/docs/apps/build/online-store/theme-app-extensions](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions)
* Scaffold & Shopify CLI — [https://shopify.dev/docs/apps/build/scaffold-app](https://shopify.dev/docs/apps/build/scaffold-app)

---

## Appendix — Quick Start checklist (short)

1. Partners → Create app → copy API key/secret
2. Replit → New Node project → set env vars
3. Shopify CLI → scaffold app → create theme extension
4. Implement widget CRUD + admin UI (Polaris)
5. Add app block schema + client-side renderer
6. Test install on dev store

---

*End of PRD*
