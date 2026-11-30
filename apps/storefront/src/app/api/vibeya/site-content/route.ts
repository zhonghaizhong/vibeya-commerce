import { sdk } from "@lib/config"
import { getMarketLocale } from "@lib/util/market-locale"
import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"
export const revalidate = 0

export async function GET(request: NextRequest) {
  try {
    const countryCode = (request.nextUrl.searchParams.get("country_code") || "us").toLowerCase()
    const locale = getMarketLocale(countryCode, request.nextUrl.searchParams.get("locale") || undefined)
    const data = await sdk.client.fetch<{ content: Record<string, string> }>(
      `/store/vibeya/site-content?country_code=${encodeURIComponent(countryCode)}&locale=${encodeURIComponent(locale)}`,
      { cache: "no-store" }
    )
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Unable to load VIBEYA homepage content", error)
    return NextResponse.json({ error: "Could not load storefront content" }, { status: 502 })
  }
}
