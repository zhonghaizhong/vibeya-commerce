import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { DEFAULT_VIBEYA_INSPIRATIONS, includeReleasedDefaultInspirations, normalizeVibeyaInspirations, VIBEYA_INSPIRATIONS_METADATA_KEY } from "../../../../lib/vibeya-inspirations"
import { DEFAULT_VIBEYA_INSPIRATION_TAXONOMY, normalizeVibeyaInspirationTaxonomy, VIBEYA_INSPIRATION_FILTER_GROUPS, VIBEYA_INSPIRATION_TAXONOMY_METADATA_KEY } from "../../../../lib/vibeya-inspiration-taxonomy"

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "store", fields: ["metadata"] })
  const metadata = data[0]?.metadata as Record<string, unknown> | undefined
  const inspirations = includeReleasedDefaultInspirations(metadata?.[VIBEYA_INSPIRATIONS_METADATA_KEY] ?? DEFAULT_VIBEYA_INSPIRATIONS)
  const taxonomy = normalizeVibeyaInspirationTaxonomy(metadata?.[VIBEYA_INSPIRATION_TAXONOMY_METADATA_KEY] ?? DEFAULT_VIBEYA_INSPIRATION_TAXONOMY)
  const canonicalInspirations = inspirations.map((entry) => entry.id === "yoga-animals-set"
    ? {
        ...entry,
        marketUrls: {
          us: "/vibeya/inspiration/animal-yoga-set.html",
          ca: "/ca/inspiration/animal-yoga-set",
          mx: "/mx/inspiration/animal-yoga-set",
          jp: "/jp/inspiration/animal-yoga-set",
        },
      }
    : entry)
  const countryCode = String(req.query.country_code ?? "us").toLowerCase()
  const matchesCountry = (entry: typeof canonicalInspirations[number]) => entry.countryCodes?.includes("*") || entry.countryCodes?.includes(countryCode)
  return res.json({
    inspirations: canonicalInspirations.filter((entry) => entry.published && matchesCountry(entry)),
    excluded_ids: canonicalInspirations.filter((entry) => !entry.published || !matchesCountry(entry)).map((entry) => entry.id),
    taxonomy,
    filter_groups: taxonomy.groups ?? VIBEYA_INSPIRATION_FILTER_GROUPS,
  })
}
