import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { VIBEYA_AI_JOBS_MODULE } from "../../../../../modules/vibeya-ai-jobs"
import { getVibeyaProductPrintAreaReference, getVibeyaProductReference } from "../../../../../lib/vibeya-product-references"
import {
  getVibeyaDesignCredits,
  reconcileVibeyaDesignReservations,
} from "../../../../../lib/vibeya-design-credits"
import { normalizeVibeyaProductDesigner, VIBEYA_PRODUCT_DESIGNER_METADATA_KEY } from "../../../../../lib/vibeya-product-designer"

type JobService = {
  createVibeyaAiJobs(data: Record<string, unknown>): Promise<any>
  updateVibeyaAiJobs(data: Record<string, unknown>): Promise<any>
  listVibeyaAiJobs(filters: Record<string, unknown>, config?: Record<string, unknown>): Promise<any[]>
}
const DESIGN_GENERATION_PRODUCT_IDS = new Set([
  "sds-167256",
  "vibeya-washed-hoodie",
  "sds-128646",
  "sds-97226",
  "sds-138708",
  "sds-172647",
  "vibeya-shower-curtain",
  "sds-137892",
  "sds-63823",
  "sds-233939",
  "sds-275844",
  "mg8014061",
  "mg8012002",
])
const MARKET_COUNTRY_CODES = new Set(["us", "ca", "jp", "mx"])
const BASKETBALL_PRINT_ZONES = ["jersey-front", "jersey-back", "shorts"] as const

const basketballPromptWithSelectedZones = (prompt: string, requestedZones: unknown): string => {
  const fromBody = Array.isArray(requestedZones)
    ? requestedZones.filter((zone): zone is typeof BASKETBALL_PRINT_ZONES[number] =>
        typeof zone === "string" && BASKETBALL_PRINT_ZONES.includes(zone as typeof BASKETBALL_PRINT_ZONES[number]))
    : []
  const fromPrompt = prompt.match(/VIBEYA_SELECTED_PRINT_ZONES:\s*([^\r\n]+)/i)?.[1]
    ?? prompt.match(/CUSTOMER-SELECTED PRINT ZONES[^:]*:\s*([^\r\n]+)/i)?.[1]
  const parsedZones = fromPrompt?.split(",").map((zone) => zone.trim())
    .filter((zone): zone is typeof BASKETBALL_PRINT_ZONES[number] =>
      BASKETBALL_PRINT_ZONES.includes(zone as typeof BASKETBALL_PRINT_ZONES[number])) ?? []
  const selectedZones = [...new Set(fromBody.length ? fromBody : parsedZones.length ? parsedZones : [...BASKETBALL_PRINT_ZONES])]
  const cleanPrompt = prompt.replace(/(?:VIBEYA_SELECTED_PRINT_ZONES|CUSTOMER-SELECTED PRINT ZONES[^:]*):[^\r\n]+(?:\r?\n){0,2}/i, "").trim()
  return `VIBEYA_SELECTED_PRINT_ZONES: ${selectedZones.join(", ")}\n\n${cleanPrompt}`
}

const serviceFor = (req: MedusaRequest) =>
  req.scope.resolve(VIBEYA_AI_JOBS_MODULE) as unknown as JobService
const customerFor = (req: MedusaRequest) =>
  (req as MedusaRequest & { auth_context?: { actor_id?: string } }).auth_context?.actor_id

const customerGenerationLocks = new Map<string, Promise<void>>()
async function withCustomerGenerationLock<T>(customerId: string, task: () => Promise<T>): Promise<T> {
  const previous = customerGenerationLocks.get(customerId) ?? Promise.resolve()
  let release = () => {}
  const current = new Promise<void>((resolve) => { release = resolve })
  customerGenerationLocks.set(customerId, current)
  await previous
  try {
    return await task()
  } finally {
    release()
    if (customerGenerationLocks.get(customerId) === current) customerGenerationLocks.delete(customerId)
  }
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const customerId = customerFor(req)
  if (!customerId) return res.status(401).json({ error: "Please sign in to view your designs." })
  const requestedCountry = String(req.query.country_code ?? "us").toLowerCase()
  const countryCode = MARKET_COUNTRY_CODES.has(requestedCountry) ? requestedCountry : "us"
  const service = serviceFor(req)
  const jobs = await service.listVibeyaAiJobs(
    { customer_id: customerId },
    { order: { created_at: "DESC" }, take: 100 }
  )
  const credits = await getVibeyaDesignCredits(req.scope, customerId, service)
  const visibleJobs = jobs.filter((job) =>
    !["deleted", "deleted-failed"].includes(job.status) && job.market_country_code === countryCode
  )
  // Jobs created before market tracking was added used the US storefront by default.
  // Keep those legacy designs available in the US while preventing them from leaking
  // into other markets where their original destination cannot be verified.
  const legacyJobs = countryCode === "us"
    ? jobs.filter((job) => !["deleted", "deleted-failed"].includes(job.status) && !job.market_country_code)
    : []
  const productIds = [...new Set([...visibleJobs, ...legacyJobs].map((job) => job.product_id).filter(Boolean))]
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY) as {
    graph: (input: Record<string, unknown>) => Promise<{ data: Array<{ id: string; title?: string }> }>
  }
  const productTitles = new Map<string, string>()
  if (productIds.length) {
    try {
      const { data: products } = await query.graph({
        entity: "product",
        fields: ["id", "title"],
        filters: { id: productIds },
        pagination: { take: productIds.length },
      })
      for (const product of products) {
        if (product.title?.trim()) productTitles.set(product.id, product.title.trim())
      }
    } catch (error) {
      console.warn("Unable to resolve product titles for VIBEYA designs", error)
    }
  }
  const stripPrivateFields = (job: any) => {
    const { references: _references, image: _image, ...publicJob } = job
    return { ...publicJob, product_title: productTitles.get(job.product_id) ?? null }
  }
  return res.json({
    jobs: visibleJobs.slice(0, 30).map(stripPrivateFields),
    legacy_jobs: legacyJobs.slice(0, 30).map(stripPrivateFields),
    credits,
  })
}

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const customerId = customerFor(req)
  if (!customerId) return res.status(401).json({ error: "Please sign in before creating a design." })

  const body = req.body as Record<string, unknown> | undefined
  const references = Array.isArray(body?.references) ? body.references : []
  const preserveBaseComposite = typeof body?.preserveBaseComposite === "string" ? body.preserveBaseComposite : ""
  let productReference = typeof body?.productReference === "string" ? body.productReference : ""
  let productPrintAreaReference = typeof body?.productPrintAreaReference === "string" ? body.productPrintAreaReference : ""
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : ""
  const productId = typeof body?.productId === "string" ? body.productId : ""
  const requestedCountry = typeof body?.marketCountryCode === "string" ? body.marketCountryCode.toLowerCase() : "us"
  const marketCountryCode = MARKET_COUNTRY_CODES.has(requestedCountry) ? requestedCountry : "us"
  const color = typeof body?.color === "string" ? body.color : ""
  const size = typeof body?.size === "string" ? body.size : ""
  if (!productId || !color || !size) {
    return res.status(400).json({ error: "Choose a product, color, and size before creating your design. These choices will be saved with it." })
  }
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY) as { graph: (input: Record<string, unknown>) => Promise<{ data: Array<{ id: string; handle?: string; status?: string; metadata?: Record<string, unknown> | null }> }> }
  const { data: matchingProducts } = await query.graph({ entity: "product", fields: ["id", "handle", "status", "metadata"], filters: { id: productId }, pagination: { take: 1 } })
  const designerConfig = normalizeVibeyaProductDesigner(matchingProducts[0]?.metadata?.[VIBEYA_PRODUCT_DESIGNER_METADATA_KEY])
  const isConfiguredProduct = designerConfig.enabled && !designerConfig.legacyProfile && !DESIGN_GENERATION_PRODUCT_IDS.has(productId)
  const configuredHandle = matchingProducts[0]?.handle ?? ""
  const isOpenWallet = isConfiguredProduct && configuredHandle === "vibeya-custom-pu-wallet"
  const knownSingleFrontProduct = [
    "vibeya-custom-clear-pvc-backpack",
    "vibeya-custom-clear-pvc-organizer-pouch-set",
    "vibeya-custom-neoprene-phone-pouch",
  ].includes(configuredHandle)
  const configuredReferenceForSelection = (side: "front" | "back" | "surface") =>
    designerConfig.references.find((reference) => reference.side === side && reference.color === color && reference.size === size)
      ?? designerConfig.references.find((reference) => reference.side === side && reference.color === color && !reference.size)
      ?? designerConfig.references.find((reference) => reference.side === side && !reference.color && !reference.size)
      ?? designerConfig.references.find((reference) => reference.side === side)
  const hasConfiguredBackReference = Boolean(configuredReferenceForSelection("back")?.baseImageUrl)
  const isSingleFrontProduct = isConfiguredProduct && (knownSingleFrontProduct || (
    designerConfig.mode === "front-back"
      && designerConfig.placements.length === 1
      && designerConfig.placements[0] === "front"
      && !hasConfiguredBackReference
  ))
  if (isSingleFrontProduct) productPrintAreaReference = ""
  if (!DESIGN_GENERATION_PRODUCT_IDS.has(productId) && !isConfiguredProduct) {
    return res.status(400).json({ error: "AI design generation is not available for this product yet. Please choose another product." })
  }
  if (!prompt && body?.productId !== "sds-128646") {
    return res.status(400).json({ error: "Please enter a design description before submitting." })
  }
  const isTumbler = body?.productId === "sds-128646"
  const isBlanket = productId === "sds-97226"
  const isBathMat = productId === "sds-138708"
  const isBeanie = productId === "sds-172647"
  const isShowerCurtain = productId === "vibeya-shower-curtain"
  const isTankini = productId === "sds-137892"
  const isYogaSet = productId === "sds-63823"
  const isApron = productId === "sds-275844"
  const isDenimCap = productId === "mg8012002"
  if (isShowerCurtain && !["36x70.8in", "60x70.8in", "70.8x70.8in", "70.8x84in"].includes(size)) {
    return res.status(400).json({ error: "Choose one of the available shower curtain sizes before creating your design." })
  }
  if (!isConfiguredProduct && (isTankini || isYogaSet || isApron || isDenimCap || ((isBlanket || isBathMat || isBeanie || isShowerCurtain) && !productReference))) {
    try {
      productReference = await getVibeyaProductReference(productId, color, size)
    } catch (error) {
      console.error("Unable to load the VIBEYA product print reference", error)
      return res.status(503).json({ error: isDenimCap ? "The cap print-area reference is not available right now. Please try again later." : isBeanie ? "The beanie print-area reference is not available right now. Please try again later." : "The product print reference is not available right now. Please try again later." })
    }
  }
  if (!isConfiguredProduct && (isTankini || isApron)) {
    try {
      productPrintAreaReference = await getVibeyaProductPrintAreaReference(productId, color)
    } catch (error) {
      console.error("Unable to load the VIBEYA product print-area guide", error)
      return res.status(503).json({ error: isApron ? "The apron print-area guide is not available right now. Please try again later." : "The tankini print-area guide is not available right now. Please try again later." })
    }
  }
  if ((isTumbler || isDenimCap) && !productReference) {
    return res.status(400).json({ error: isDenimCap ? "The cap print-area reference is missing. Refresh the page and try again." : "The tumbler print-area reference is missing. Refresh the page and try again." })
  }
  if (isShowerCurtain && !productReference) {
    return res.status(400).json({ error: "The selected shower curtain size reference is missing. Refresh the page and try again." })
  }
  if (isTankini && !productReference) {
    return res.status(400).json({ error: "The tankini print-area reference is missing. Refresh the page and try again." })
  }
  if (isTankini && !productPrintAreaReference) {
    return res.status(400).json({ error: "The tankini print-area guide is missing. Refresh the page and try again." })
  }
  if (isApron && (!productReference || !productPrintAreaReference)) {
    return res.status(400).json({ error: "The apron blank reference or bib print-area guide is missing. Refresh the page and try again." })
  }
  if (productReference && (productReference.length > (isTankini || isYogaSet || isApron || isConfiguredProduct ? 2500000 : isDenimCap ? 120000 : isBeanie || isShowerCurtain ? 32000 : 14000) || !/^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(productReference))) {
    return res.status(400).json({ error: "The product print-area reference is invalid. Refresh the page and try again." })
  }
  if (productPrintAreaReference && (productPrintAreaReference.length > 2500000 || !/^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(productPrintAreaReference))) {
    return res.status(400).json({ error: "The tankini print-area guide is invalid. Refresh the page and try again." })
  }
  const isBasketballUniform = productId === "sds-233939"
  const savedPrompt = isBasketballUniform
    ? basketballPromptWithSelectedZones(prompt, body?.printZones)
    : prompt
  if (isBasketballUniform && Array.isArray(body?.printZones) && !body.printZones.some((zone) => BASKETBALL_PRINT_ZONES.includes(zone as typeof BASKETBALL_PRINT_ZONES[number]))) {
    return res.status(400).json({ error: "Choose at least one valid basketball uniform print area." })
  }
  const placement = isConfiguredProduct && designerConfig.mode === "full-surface" ? "wrap" : isYogaSet ? "both" : isBlanket || isBathMat || isBeanie || isDenimCap || isShowerCurtain || isTankini || isBasketballUniform || isApron ? "front" : body?.printPlacement
  const placementGuideCount = isConfiguredProduct ? designerConfig.mode === "full-surface" || isOpenWallet || isSingleFrontProduct ? 0 : placement === "both" ? 2 : 1 : isBlanket || isBathMat || isBeanie || isDenimCap || isShowerCurtain || isTankini || isYogaSet || isBasketballUniform || isApron ? 0 : placement === "both" ? 2 : ["front", "back", "wrap"].includes(String(placement)) ? 1 : 0
  const maximumReferences = isConfiguredProduct && designerConfig.mode === "full-surface" || isTumbler || isBlanket || isBathMat || isBeanie || isDenimCap || isShowerCurtain || isTankini || isYogaSet || isBasketballUniform || isApron ? 6 : 2 + placementGuideCount + 6
  if (isConfiguredProduct && designerConfig.mode === "full-surface" && !productReference) return res.status(400).json({ error: "The configured blank product reference is missing." })
  if (isConfiguredProduct && designerConfig.mode === "front-back" && references.length < (isSingleFrontProduct ? 2 : 2 + placementGuideCount)) return res.status(400).json({ error: "The configured product image or print-area guide is missing." })
  if (references.length > maximumReferences || references.some((item) => typeof item !== "string") || JSON.stringify(references).length > 300_000 || preserveBaseComposite.length > 150_000 || (preserveBaseComposite && !/^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(preserveBaseComposite))) {
    return res.status(400).json({ error: "The reference image is too large. Please compress it and try again." })
  }

  const service = serviceFor(req)
  const reservation = await withCustomerGenerationLock(customerId, async () => {
    const available = await getVibeyaDesignCredits(req.scope, customerId, service)
    if (available.remaining < 1) return { exhausted: true as const, credits: available }

    const job = await service.createVibeyaAiJobs({
      customer_id: customerId,
      status: "reservation_pending",
      prompt: savedPrompt,
      product_id: productId,
      market_country_code: marketCountryCode,
      color,
      size,
      print_placement: String(placement ?? ""),
      preserve_original_design: body?.preserveOriginalDesign === true,
      references: JSON.stringify({ images: references, preserveBaseComposite, productReference, productPrintAreaReference }),
    })
    const reconciled = await reconcileVibeyaDesignReservations(req.scope, customerId, service)
    if (!reconciled.acceptedJobIds.includes(job.id)) {
      return { exhausted: true as const, credits: reconciled.credits }
    }
    return { exhausted: false as const, job, credits: reconciled.credits }
  })
  if (reservation.exhausted) {
    return res.status(403).json({
      error: "You have used all available design generations.",
      credits: reservation.credits,
    })
  }

  return res.status(202).json({
    job: { id: reservation.job.id, status: reservation.job.status },
    credits: reservation.credits,
  })
}
