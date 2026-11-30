import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import {
  isVibeyaSiteContentLocale,
  normalizeVibeyaSiteContent,
  VIBEYA_SITE_CONTENT_METADATA_KEY,
  type VibeyaSiteContentLocale,
} from "../../../../lib/vibeya-site-content"

const MARKET_LOCALES: Record<string, string> = { us: "en-US", ca: "en-CA", jp: "ja-JP", mx: "es-MX" }

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const countryCode = String(req.query.country_code ?? "us").trim().toLowerCase()
  if (!Object.prototype.hasOwnProperty.call(MARKET_LOCALES, countryCode)) return res.status(404).json({ error: "This destination is not available." })
  const requestedLocale = String(req.query.locale ?? "")
  const locale: VibeyaSiteContentLocale = isVibeyaSiteContentLocale(requestedLocale)
    ? requestedLocale
    : MARKET_LOCALES[countryCode] as VibeyaSiteContentLocale

  try {
    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({ entity: "store", fields: ["metadata"] })
    const metadata = data[0]?.metadata as Record<string, unknown> | undefined
    const content = normalizeVibeyaSiteContent(metadata?.[VIBEYA_SITE_CONTENT_METADATA_KEY])
    return res.json({ country_code: countryCode, locale, content: content[locale] ?? {} })
  } catch (error) {
    console.error("Unable to read VIBEYA storefront content", error)
    return res.status(500).json({ error: "Could not load storefront content." })
  }
}
