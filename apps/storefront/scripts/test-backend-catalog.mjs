import assert from "node:assert/strict"
import test from "node:test"
import { backendCatalogPreviewEnabled, projectBackendCatalog } from "../src/lib/vibeya/backend-catalog.ts"

const handle = "vibeya-custom-double-sided-pencil-pouch"
const markets = [
  ["us", "en-US", "us", "usd", 18.99],
  ["ca", "en-CA", "us", "cad", 27.99],
  ["jp", "ja-JP", "jp", "jpy", 3099],
  ["mx", "es-MX", "mx", "mxn", 379.99],
]
const create = ([country, locale, mediaCountry, currency, amount]) => ({
  ctx: { country, locale, mediaCountry },
  market: {
    region: { id: "reg_" + country, currency_code: currency },
    product_ids: ["prod_pouch"],
    localized_media: { prod_pouch: { [mediaCountry]: ["/vibeya/pouch-" + mediaCountry + ".png"] } },
    product_content: { prod_pouch: { [locale]: { name: "Localized " + locale } } },
    product_designer: { prod_pouch: { enabled: true, mode: "front-back", placements: ["front", "back", "both"],
      galleryUrls: ["/vibeya/front.png", "/vibeya/back.png"] } },
    category_groups: [{ handle: "accessories", name: "Accessories", productHandles: [handle, "hidden", handle] }],
    category_content: { accessories: { label: "Accessories", locales: {
      [locale]: { label: "Category " + locale, description: "Description", seoTitle: "Title" }
    } } },
  },
  product: { id: "prod_pouch", handle, title: "Pencil pouch", thumbnail: "/backup.jpg",
    variants: [{ id: "variant_black", manage_inventory: false,
      options: [{ option_id: "opt_color", value: "Black", option: { title: "Color" } }],
      calculated_price: { currency_code: currency, calculated_amount: amount } }] },
})

test("preview is disabled by default and requires the exact opt-in", () => {
  for (const value of [undefined, "", "0", "true", " 1", "01"]) assert.equal(backendCatalogPreviewEnabled(value), false)
  assert.equal(backendCatalogPreviewEnabled("1"), true)
})

for (const marketCase of markets) {
  test(`${marketCase[0]} uses its own backend price, locale, media, category and designer profile`, () => {
    const { ctx, market, product } = create(marketCase)
    const result = projectBackendCatalog(market, [product], ctx)
    const [item] = result.products
    const [category] = result.categories
    assert.equal(result.country, ctx.country)
    assert.equal(result.locale, ctx.locale)
    assert.equal(result.currency_code, marketCase[3])
    assert.deepEqual(item.price_range, { min: marketCase[4], max: marketCase[4], currency_code: marketCase[3] })
    assert.equal(item.media[0], "/vibeya/pouch-" + ctx.mediaCountry + ".png")
    assert.deepEqual(item.content, { name: "Localized " + ctx.locale })
    assert.deepEqual(item.designer.placements, ["front", "back", "both"])
    assert.deepEqual(item.variants[0].options, [{ id: "opt_color", label: "Color", value: "Black" }])
    assert.equal(item.variants[0].inventory, "not_tracked")
    assert.deepEqual(category.product_handles, [handle])
    assert.equal(category.label, "Category " + ctx.locale)
  })
}

test("variants keep exact prices and unavailable values rather than inheriting a price or inventory", () => {
  const { ctx, market, product } = create(markets[2])
  product.variants = [
    { id: "red", manage_inventory: true, inventory_quantity: 0, calculated_price: { currency_code: "usd", calculated_amount: 20 } },
    { id: "blue", manage_inventory: true, inventory_quantity: 2, calculated_price: { currency_code: "jpy", calculated_amount: 3099 } },
    { id: "green", manage_inventory: true, allow_backorder: true, inventory_quantity: 0, calculated_price: { currency_code: "JPY", calculated_amount: 3299 } },
    { id: "white", manage_inventory: true },
    { id: "invalid", calculated_price: { currency_code: "jpy", calculated_amount: -10 } },
  ]
  const result = projectBackendCatalog(market, [product], ctx).products[0]
  assert.deepEqual(result.variants.map((v) => [v.price?.amount ?? null, v.inventory]), [
    [null, "out_of_stock"], [3099, "in_stock"], [3299, "backorder_allowed"], [null, "unknown"], [null, "unknown"],
  ])
  assert.deepEqual(result.price_range, { min: 3099, max: 3299, currency_code: "jpy" })
  assert.equal(Object.hasOwn(result.variants[1], "inventory_quantity"), false)
  assert.equal(projectBackendCatalog(market, [{ ...product, variants: [{ id: "no-price" }] }], ctx).products[0].price_range, null)
})

test("unassigned products, duplicate responses and invalid media are excluded", () => {
  const { ctx, market, product } = create(markets[0])
  market.product_ids.push("missing")
  market.localized_media.prod_pouch.us = ["//external.invalid/image", "http://example.com/a", "https://127.0.0.1/x", "/good", "/good"]
  const result = projectBackendCatalog(market, [product, product, { ...product, id: "unassigned", handle: "hidden" }], ctx)
  assert.equal(result.products.length, 1)
  assert.deepEqual(result.products[0].media, ["/good", "/backup.jpg"])
  assert.deepEqual(result.diagnostics, { market_product_count: 2, returned_product_count: 1 })
  assert.deepEqual(result.categories[0].product_handles, [handle])
})

test("parity check catches customer-visible differences without comparing staging origins", async () => {
  const { compareMarket } = await import("./check-backend-catalog-parity.mjs")
  const { ctx, market, product } = create(markets[2])
  const live = { region: { currency_code: "jpy" }, products: [{
    id: product.id, handle, title: product.title,
    storefront_content: { name: "Localized ja-JP" },
    image: "https://www.vibeyastudio.com/vibeya/pouch-jp.png",
    market_images: ["/vibeya/pouch-jp.png"], price: 3099, currency_code: "jpy", colors: ["Black"],
    designer_config: market.product_designer.prod_pouch,
  }] }
  const candidate = projectBackendCatalog(market, [product], ctx)
  assert.deepEqual(compareMarket("jp", live, candidate).changes, [])
  candidate.products[0].price_range.min = 3199
  candidate.products[0].media[0] = "https://different.example/vibeya/pouch-jp.png"
  assert.deepEqual(compareMarket("jp", live, candidate).changes.map((change) => change.kind),
    ["market_price", "primary_image", "market_gallery"])
})

test("a variant can resolve its option label by backend option ID", () => {
  const { ctx, market, product } = create(markets[0])
  product.options = [{ id: "opt_color", title: "Color" }]
  delete product.variants[0].options[0].option
  const [variant] = projectBackendCatalog(market, [product], ctx).products[0].variants
  assert.equal(variant.options[0].label, "Color")
})
