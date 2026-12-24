# ALL MATKA

A static, frontend-only, mobile app-style recipe discovery web application featuring **1,039 unique, complete recipes** across Vegetarian, Non-Vegetarian, Indian, and International cuisines.

Built with **React, Vite, TypeScript, and Tailwind CSS** — ready for Vercel, Netlify, or future Capacitor Android packaging. Zero backend, zero database, zero login required.

## Highlights

- **Native app-style navigation:** Smooth splash screen directly to Home, minimal top header, fixed elevated bottom tab bar (`Home`, `Explore`, `Saved`, `Policy`), and a Settings-style Policy hub.
- **1,039 unique verified recipes:** Stored locally across `src/data/recipes/indian.json`, `vegetarian.json`, `non-vegetarian.json`, `international.json`, and `categories.json`.
- **Real licensed food photography:** Local editorial photography for flagship dishes plus properly credited Wikimedia Commons & TheMealDB photography with graceful fallbacks.
- **Kitchen tools (no login required):** Instant name & ingredient search, Veg/Non-Veg/Cuisine/Category/Difficulty filters, adjustable servings scaler, checkable ingredients & instructions, built-in cooking timer with audio chime, print layout, Web Share / copy link, and `localStorage` Favorites & Recently Viewed history.
- **SEO ready:** Dynamic page `<title>` & meta descriptions, Open Graph/Twitter cards, canonical URLs, Schema.org `Recipe` JSON-LD, `public/sitemap.xml`, and `public/robots.txt`.

## Data Structure

```text
src/
  data/
    recipes/
      indian.json          # 58 Indian recipes (non-overlapping)
      vegetarian.json      # 388 international vegetarian recipes
      non-vegetarian.json  # 347 international non-vegetarian recipes
      international.json   # 246 additional international recipes
      categories.json      # Category metadata, counts, and source licenses
```

Total unique records across all 4 recipe JSON files: **1,039** (zero duplicate IDs or slugs).

## Local Development & Build

```bash
npm install
npm run dev      # Start local dev server
npm run lint     # Type-check with TypeScript
npm run build    # Production build into dist/
npm run preview  # Preview production build
```

## Refreshing Recipe Data

The catalog was built using `scripts/build-recipes.mjs`, which combines original ALL MATKA editorial recipes with open-licensed entries from Wikibooks Cookbook (CC BY-SA 4.0) + Wikimedia Commons photos and TheMealDB public API:

```bash
node scripts/build-recipes.mjs
```

## Deployment (Vercel / Netlify)

- **Vercel:** `vercel.json` is preconfigured for SPA route rewrites (e.g., `/recipes/paneer-butter-masala`).
- **Netlify:** `public/_redirects` is preconfigured for SPA route fallbacks.
- **Build command:** `npm run build`
- **Output directory:** `dist`
