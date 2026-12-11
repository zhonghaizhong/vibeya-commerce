# Vibeya backend-driven catalog rollout

Scope: United States (USD), Canada (CAD), Japan (JPY), Mexico (MXN). The currently deployed appearance, navigation, localized URLs and customer workflows are the acceptance baseline. The double-sided pencil pouch is the first comparison item, not a market or catalog restriction.

## Stage 1: Read-only preview, no customer traffic

- The existing catalog, pages, cart, checkout, AI Studio, static assets and SEO routes are unchanged. There is no database migration, production configuration change, or real purchase.
- The separate GET `/api/vibeya/catalog-preview?country_code=us` returns 404 by default. Set `VIBEYA_CATALOG_PREVIEW_ENABLED=1` **only in an isolated test environment**, with no links from the public storefront. It sends no-store and noindex headers. Remove the setting to disable it; do not set it in production.
- Preview data comes from the Medusa market endpoint and Store API, not the storefront's old local catalog: one market, localized content, gallery, categories, actual SKU IDs and their distinct price/options/inventory status, and the backend's designer profile. Missing or wrong-currency prices remain missing; no guessed exchange rate. Canada retains the current English media selection.
- Market membership means the product has passed the existing country/assortment selection. It is not a promise of service to a full shipping address or successful checkout. The production cart, stock reservation, shipping quote, tax and payment remain authoritative. Preview does not expose raw stock counts or internal fulfillment metadata.
- Run `node --test apps/storefront/scripts/test-backend-catalog.mjs` from the repository root for the projection tests.

## Stage 2: Compare before changing the data source

Run the read-only parity gate against two distinct origins:

```sh
node apps/storefront/scripts/check-backend-catalog-parity.mjs https://vibeyastudio.com http://127.0.0.1:8000
```

A nonzero exit means source differences or failure to read a market. It compares visible catalog fields, not final checkout, page screenshots, or all inventory and fulfillment behavior.

### First comparison with the current catalog (2026-12-11)

Local preview read the actual public Medusa Store API. The US catalog returned 21 products; CA, JP and MX each returned 9. Across the 48 market listings, product IDs, names, minimum market prices/currencies, color/size options and designer modes/placements matched after loading the backend option definitions. The comparison still found **7 image differences**: three US cover images were only supplied by the old storefront fallback, and the yoga-set gallery in all four markets still selected older images from the backend (slides 3–5). The desired exact image paths are recorded in [the media parity plan](./vibeya-market-media-parity-baseline.json).

Do not turn on a live consumer with these differences. In a separate backend test environment, configure the approved cover images and ordered localized galleries using the existing product/market administration. CA retains its existing US-English gallery selection. The plan is data for review, not a migration script and has not been applied. Verify the four catalogs again and compare rendered layouts before activating anything.


Compare the preview against the current storefront in all four market/language combinations (US/en-US, CA/en-CA, JP/ja-JP, MX/es-MX). Verify the pencil pouch and at least one existing multi-variant product per market, plus an item intentionally ineligible for that market. Confirm homepage, categories, search, detail, AI Studio and cart all resolve the same SKU, displayed price/currency, media, and allowed print areas. Compare desktop/mobile screenshots, product and inspiration URLs, market switching, and page loading. Preserve editorial differences and SEO where intentional. A missing price or configuration should block rollout, not change an existing customer's experience.

In a test environment only: edit a backend price or gallery once, confirm the participating screens update without a front-end deployment, then check a sandbox order retains its configuration snapshot. Exercise out-of-stock, missing price, no eligible shipping option, and payment failure without real charges. Record intentional divergences and fix the source data rather than copying values into front-end code.

## Stage 3: Activate gradually and keep rollback

Reuse existing admin product, designer, market, category and store-content tools; do not create a second catalog. Add consumers behind an internal switch and prove visual/interaction parity before exposing the new data path. Keep current public URLs and components; retire legacy fallbacks only after validation. Roll out one market at a time, with all four required for completion. If a customer-facing regression appears, turn off the new consumer and return to the existing renderer. Migrate homepage/navigation/inspiration publishing after the product and checkout handoff is proven.
