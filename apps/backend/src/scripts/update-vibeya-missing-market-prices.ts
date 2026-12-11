import { batchProductVariantsWorkflow } from "@medusajs/medusa/core-flows"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"

const marketRates = {
  cad: 1.4316,
  mxn: 19.834,
  jpy: 161.26,
} as const

const roundUpToEnding = (amount: number, increment: number, ending: number) =>
  Math.ceil((amount - ending) / increment) * increment + ending

const products = [
  {
    id: "prod_01M7ZC42PNV4VBHY16N16Z8VGM",
    handle: "vibeya-custom-drawstring-gym-bag-with-shoe-compartment",
    variantId: "variant_01M80J3J5D0T9TCQAM4J38RM4K",
    usd: 18.99,
    marketUsd: 18.99,
  },
  {
    id: "prod_01M90R17VZ63Q91WK04G4JGB2G",
    handle: "vibeya-custom-clear-pvc-organizer-pouch-set",
    variantId: "variant_01M90R180HT26AJSP4SBRW6HDS",
    usd: 18.99,
    marketUsd: 17.99,
  },
  {
    id: "prod_01M9A8JZZDQ2W8BGVJ7XT9HF3S",
    handle: "vibeya-custom-neoprene-phone-pouch",
    variantId: "variant_01M9A8K047C00ZRB2BRK1R3PKM",
    usd: 16.99,
    marketUsd: 16.99,
  },
  {
    id: "prod_01M9F7W5W2NJXVBFJ4MBY5R50Q",
    handle: "vibeya-custom-pet-training-waist-bag",
    variantId: "variant_01M9F7W60G1HKWA46PF3AGNHB2",
    usd: 19.99,
    marketUsd: 18.99,
  },
] as const

const getTargetPrices = (usd: number) => [
  { currency_code: "cad", amount: roundUpToEnding(usd * marketRates.cad, 1, 0.99) },
  { currency_code: "mxn", amount: roundUpToEnding(usd * marketRates.mxn, 1, 0.99) },
  { currency_code: "jpy", amount: roundUpToEnding(usd * marketRates.jpy, 100, 99) },
]

export default async function updateVibeyaMissingMarketPrices({ container }: ExecArgs) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const { data: foundProducts } = await query.graph({
    entity: "product",
    fields: [
      "id",
      "handle",
      "title",
      "status",
      "variants.id",
      "variants.prices.id",
      "variants.prices.amount",
      "variants.prices.currency_code",
    ],
    pagination: { take: 1000 },
  })

  const updates = products.map((target) => {
    const product = (foundProducts as any[]).find((entry) => entry.id === target.id)
    if (!product || product.handle !== target.handle || product.status !== "published") {
      throw new Error(`Published target product ${target.handle} (${target.id}) was not found; no price updates were applied.`)
    }
    if (product.variants?.length !== 1 || product.variants[0].id !== target.variantId) {
      throw new Error(`Unexpected variants for ${target.handle}; no price updates were applied.`)
    }

    const variant = product.variants[0]
    const currentPrices = variant.prices ?? []
    const usdPrice = currentPrices.find((price: any) => price.currency_code?.toLowerCase() === "usd")
    if (!usdPrice || Math.abs(Number(usdPrice.amount) - target.usd) > 0.001) {
      throw new Error(`USD base price mismatch for ${target.handle}; no price updates were applied.`)
    }

    const targetPrices = getTargetPrices(target.marketUsd)
    const hasAllMarketPrices = targetPrices.every((targetPrice) =>
      currentPrices.some((price: any) => price.currency_code?.toLowerCase() === targetPrice.currency_code)
    )
    if (hasAllMarketPrices) {
      return { id: target.variantId, prices: [], handle: target.handle, title: product.title, targetPrices, skipped: true }
    }

    const prices = currentPrices.map((price: any) => {
      const replacement = targetPrices.find((entry) => entry.currency_code === price.currency_code?.toLowerCase())
      return replacement ? { id: price.id, amount: replacement.amount } : { id: price.id }
    })
    for (const targetPrice of targetPrices) {
      if (!currentPrices.some((price: any) => price.currency_code?.toLowerCase() === targetPrice.currency_code)) {
        prices.push(targetPrice)
      }
    }

    return { id: target.variantId, prices, handle: target.handle, title: product.title, targetPrices, skipped: false }
  })

  const pendingUpdates = updates.filter((update) => !update.skipped)
  if (pendingUpdates.length) {
    await batchProductVariantsWorkflow(container).run({
      input: { update: pendingUpdates.map(({ id, prices }) => ({ id, prices })) },
    })
  }

  const { data: verifiedProducts } = await query.graph({
    entity: "product",
    fields: [
      "id",
      "handle",
      "variants.id",
      "variants.prices.amount",
      "variants.prices.currency_code",
    ],
    pagination: { take: 1000 },
  })

  for (const update of updates) {
    if (update.skipped) {
      logger.info(`${update.title}: destination currency prices already exist; left untouched.`)
      continue
    }
    const product = (verifiedProducts as any[]).find((entry) => entry.id === products.find((item) => item.handle === update.handle)?.id)
    const variant = product?.variants?.find((entry: any) => entry.id === update.id)
    for (const expected of update.targetPrices) {
      const actual = variant?.prices?.find((price: any) => price.currency_code?.toLowerCase() === expected.currency_code)
      if (!actual || Number(actual.amount) !== expected.amount) {
        throw new Error(`Price verification failed for ${update.handle} in ${expected.currency_code}.`)
      }
    }
    logger.info(`${update.title}: USD base unchanged; ${update.targetPrices.map(({ currency_code, amount }) => `${currency_code.toUpperCase()} ${amount}`).join(", ")}`)
  }
}
