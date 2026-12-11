import { sdk } from "@lib/config"
import { getMarketLocale } from "@lib/util/market-locale"
import { backendCatalogPreviewEnabled, projectBackendCatalog } from "@lib/vibeya/backend-catalog"
import { isSupportedMarketCountry } from "@lib/vibeya/markets"
import { getVibeyaMarket } from "@lib/vibeya/region"
import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"
const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" }
const fields = [
  "id,handle,title,subtitle,description,thumbnail,*images,*categories,*options,*variants,*variants.options",
  "*variants.calculated_price,+variants.manage_inventory,+variants.allow_backorder,+variants.inventory_quantity",
].join(",")

export async function GET(request: NextRequest) {
  const respond = (body: unknown, status = 200) => NextResponse.json(body, { status, headers })
  if (!backendCatalogPreviewEnabled(process.env.VIBEYA_CATALOG_PREVIEW_ENABLED)) {
    return respond({ error: "Not found" }, 404)
  }

  const country = (request.nextUrl.searchParams.get("country_code") ?? "").toLowerCase()
  if (!isSupportedMarketCountry(country)) return respond({ error: "Unsupported market" }, 404)
  const locale = getMarketLocale(country, request.nextUrl.searchParams.get("locale") ?? undefined)
  try {
    const market = await getVibeyaMarket(country)
    if (!market.region) return respond({ error: "Market has no region" }, 404)

    const { region } = market
    const ids = Array.from(new Set(market.product_ids))
    const entries = []
    // Query only eligible IDs, in bounded chunks, so the legacy 100-item ceiling
    // cannot silently drop products. The Store API still enforces its own scope.
    for (let offset = 0; offset < ids.length; offset += 50) {
      const batch = ids.slice(offset, offset + 50)
      const { products } = await sdk.store.product.list({
        id: batch,
        region_id: region.id,
        locale,
        limit: batch.length,
        fields,
      })
      entries.push(...products)
    }
    // Preserve Canada's existing English gallery selection in this candidate.
    const mediaCountry = country === "ca" && locale === "en-CA" ? "us" : country
    return respond(projectBackendCatalog({ ...market, region }, entries, { country, locale, mediaCountry }))
  } catch {
    return respond({ error: "Backend catalog is unavailable" }, 502)
  }
}
