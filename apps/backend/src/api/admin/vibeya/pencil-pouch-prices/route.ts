import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { batchProductVariantsWorkflow } from "@medusajs/medusa/core-flows"

const PRODUCT_ID = "prod_01M9HPVD69MQVZTJCFSJSSGGBA"
const PRODUCT_HANDLE = "vibeya-custom-double-sided-pencil-pouch"
const VARIANT_ID = "variant_01M9HPVD9S2NHZRE2YK1M10QDA"
const MARKET_PRICES = [
  { currency_code: "usd", amount: 18.99 },
  { currency_code: "cad", amount: 27.99 },
  { currency_code: "mxn", amount: 379.99 },
  { currency_code: "jpy", amount: 3099 },
] as const

async function getTargetVariant(req: MedusaRequest) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "product",
    fields: [
      "id",
      "handle",
      "title",
      "status",
      "variants.id",
      "variants.title",
      "variants.prices.id",
      "variants.prices.amount",
      "variants.prices.currency_code",
    ],
    filters: { id: PRODUCT_ID, handle: PRODUCT_HANDLE },
    pagination: { take: 1 },
  })
  const product = data[0] as any
  if (!product || product.id !== PRODUCT_ID || product.handle !== PRODUCT_HANDLE) return null
  const variant = (product.variants ?? []).find((item: any) => item.id === VARIANT_ID)
  return variant ? { product, variant } : null
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const target = await getTargetVariant(req)
    if (!target) return res.status(404).json({ error: "Target pencil pouch variant was not found." })
    return res.json({
      product: { id: PRODUCT_ID, handle: PRODUCT_HANDLE, title: target.product.title, status: target.product.status },
      variant: { id: VARIANT_ID, title: target.variant.title },
      prices: target.variant.prices ?? [],
      target_prices: MARKET_PRICES,
    })
  } catch (error) {
    console.error("Unable to read pencil pouch prices", error)
    return res.status(500).json({ error: "Could not read pencil pouch market prices." })
  }
}

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const target = await getTargetVariant(req)
    if (!target) return res.status(404).json({ error: "Target pencil pouch variant was not found." })
    if (target.product.status !== "published") return res.status(409).json({ error: "The pencil pouch must be published before market prices can be fixed." })

    const currentPrices = target.variant.prices ?? []
    const updatedPrices = currentPrices.map((price: any) => {
      const targetPrice = MARKET_PRICES.find((entry) => entry.currency_code === price.currency_code?.toLowerCase())
      return targetPrice ? { id: price.id, amount: targetPrice.amount } : { id: price.id }
    })
    for (const targetPrice of MARKET_PRICES) {
      if (!currentPrices.some((price: any) => price.currency_code?.toLowerCase() === targetPrice.currency_code)) {
        updatedPrices.push({ amount: targetPrice.amount, currency_code: targetPrice.currency_code })
      }
    }

    await batchProductVariantsWorkflow(req.scope).run({ input: { update: [{ id: VARIANT_ID, prices: updatedPrices }] } })
    const verified = await getTargetVariant(req)
    return res.json({
      product_id: PRODUCT_ID,
      variant_id: VARIANT_ID,
      prices: verified?.variant.prices ?? [],
      target_prices: MARKET_PRICES,
    })
  } catch (error) {
    console.error("Unable to update pencil pouch prices", error)
    return res.status(500).json({ error: error instanceof Error ? error.message : "Could not update pencil pouch market prices." })
  }
}
