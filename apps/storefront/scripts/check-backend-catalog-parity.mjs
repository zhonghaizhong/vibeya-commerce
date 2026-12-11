import { pathToFileURL } from "node:url"

export const MARKETS = Object.freeze({ us: ["usd", "en-US"], ca: ["cad", "en-CA"], jp: ["jpy", "ja-JP"], mx: ["mxn", "es-MX"] })

const mediaKey = (value) => {
  if (!value) return null
  try {
    const url = new URL(value, "https://vibeyastudio.com")
    return (["vibeyastudio.com", "www.vibeyastudio.com"].includes(url.hostname) ? "" : url.origin) + url.pathname + url.search
  } catch {
    return value
  }
}
const items = (values) => Array.from(new Set((values ?? []).filter(Boolean))).sort()
const same = (left, right) => JSON.stringify(items(left)) === JSON.stringify(items(right))
const localizedName = (content, title) => typeof content?.name === "string" && content.name.trim() ? content.name.trim() : title

export function compareMarket(country, live, candidate) {
  const [currency, locale] = MARKETS[country] ?? []
  if (!currency || !Array.isArray(live?.products) || !Array.isArray(candidate?.products) ||
    candidate.schema_version !== "backend-catalog-v1") throw new Error("Unexpected catalog response schema")
  const changes = []
  const issue = (kind, handle, live, candidate) => changes.push({ kind, handle, live, candidate })
  if (candidate.country !== country || candidate.locale !== locale ||
    candidate.currency_code !== currency || live.region?.currency_code !== currency) {
    issue("market_context", null, [country, locale, live.region?.currency_code],
      [candidate.country, candidate.locale, candidate.currency_code])
  }
  const old = new Map(live.products.map((product) => [product.handle, product]))
  const next = new Map(candidate.products.map((product) => [product.handle, product]))
  if (old.size !== live.products.length || next.size !== candidate.products.length) {
    issue("duplicate_handles", null, live.products.length - old.size, candidate.products.length - next.size)
  }
  for (const [handle, item] of old) {
    const preview = next.get(handle)
    if (!preview) { issue("missing_product", handle, item.id, null); continue }
    if (item.id !== preview.id) issue("product_id", handle, item.id, preview.id)
    const beforeName = localizedName(item.storefront_content, item.title)
    const afterName = localizedName(preview.content, preview.title)
    if (beforeName !== afterName) issue("product_name", handle, beforeName, afterName)
    if (item.price !== (preview.price_range?.min ?? null) || item.currency_code !== (preview.price_range?.currency_code ?? currency)) {
      issue("market_price", handle, [item.price, item.currency_code], [preview.price_range?.min ?? null, preview.price_range?.currency_code ?? currency])
    }
    const hero = mediaKey(item.image)
    if (hero !== mediaKey(preview.media?.[0])) issue("primary_image", handle, hero, mediaKey(preview.media?.[0]))
    const liveGallery = (item.market_images ?? []).map(mediaKey)
    if (liveGallery.length && JSON.stringify(liveGallery) !== JSON.stringify((preview.media ?? []).slice(0, liveGallery.length).map(mediaKey))) {
      issue("market_gallery", handle, liveGallery, (preview.media ?? []).map(mediaKey))
    }
    for (const [key, label] of [["colors", "color"], ["sizes", "size"]]) {
      const values = (preview.variants ?? []).flatMap((variant) => (variant.options ?? [])
        .filter((option) => option.label?.toLowerCase() === label).map((option) => option.value))
      if (!same(item[key], values)) issue(key, handle, items(item[key]), items(values))
    }
    const legacyProfile = item.designer_config
    const nextProfile = preview.designer
    if (Boolean(legacyProfile?.enabled) !== Boolean(nextProfile?.enabled) ||
      (legacyProfile?.enabled && (legacyProfile.mode !== nextProfile?.mode || !same(legacyProfile.placements, nextProfile?.placements)))) {
      issue("designer_profile", handle, [legacyProfile?.mode, legacyProfile?.placements], [nextProfile?.mode, nextProfile?.placements])
    }
    const referenceKey = ({ color, size, side, baseImageUrl, printAreaImageUrl }) =>
      JSON.stringify([color, size, side, mediaKey(baseImageUrl), mediaKey(printAreaImageUrl)])
    const liveReferences = (legacyProfile?.references ?? []).map(referenceKey)
    const candidateReferences = (nextProfile?.references ?? []).map(referenceKey)
    if (!same(liveReferences, candidateReferences)) {
      issue("design_references", handle, liveReferences, candidateReferences)
    }
  }
  for (const [handle, item] of next) if (!old.has(handle)) issue("new_product", handle, null, item.id)
  return { country, locale, live_count: live.products.length, preview_count: candidate.products.length, changes }
}

function endpoint(base, path, country, locale) {
  const url = new URL(path, base)
  if (url.username || url.password ||
    (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)))) {
    throw new Error("Use a public HTTPS origin or local HTTP preview origin (without credentials).")
  }
  url.searchParams.set("country_code", country)
  url.searchParams.set("locale", locale)
  return url
}
async function read(url) {
  const response = await fetch(url, { redirect: "error", headers: { accept: "application/json" }, signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error(`${url.origin}${url.pathname}: HTTP ${response.status}`)
  return response.json()
}

async function main() {
  const [liveOrigin, previewOrigin] = process.argv.slice(2)
  if (!liveOrigin || !previewOrigin) throw new Error("Usage: node check-backend-catalog-parity.mjs LIVE_ORIGIN PREVIEW_ORIGIN")
  if (new URL(liveOrigin).origin === new URL(previewOrigin).origin) throw new Error("Use a separate preview origin; never enable it on the live site for parity checks.")
  const results = []
  for (const [country, [, locale]] of Object.entries(MARKETS)) {
    try {
      const [live, candidate] = await Promise.all([
        read(endpoint(liveOrigin, "/api/vibeya/catalog", country, locale)),
        read(endpoint(previewOrigin, "/api/vibeya/catalog-preview", country, locale)),
      ])
      results.push(compareMarket(country, live, candidate))
    } catch (error) {
      results.push({ country, locale, error: error.message })
    }
  }
  console.log(JSON.stringify(results, null, 2))
  if (results.some((result) => result.error || result.changes.length)) process.exitCode = 1
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1 })
}
