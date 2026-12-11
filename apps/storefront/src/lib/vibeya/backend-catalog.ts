// Read-only storefront projection. Never import the legacy product defaults here.
type Price = { calculated_amount?: number | null; currency_code?: string | null }
type Variant = {
  id: string
  title?: string | null
  options?: readonly ({ value?: string | null; option_id?: string | null; option?: { title?: string | null } | null } | null)[] | null
  calculated_price?: Price | null
  manage_inventory?: boolean | null
  allow_backorder?: boolean | null
  inventory_quantity?: number | null
}
type Product = {
  id: string
  handle?: string | null
  title: string
  subtitle?: string | null
  description?: string | null
  thumbnail?: string | null
  images?: readonly { url?: string | null }[] | null
  categories?: readonly { handle?: string | null }[] | null
  options?: readonly { id: string; title?: string | null }[] | null
  variants?: readonly Variant[] | null
}
type DesignerReference = {
  color: string
  size: string
  side: "front" | "back" | "surface"
  baseImageUrl: string
  printAreaImageUrl: string
}
type Designer = {
  enabled: boolean
  legacyProfile?: string
  mode: "front-back" | "full-surface"
  placements: readonly ("front" | "back" | "both" | "wrap")[]
  galleryUrls?: string[]
  references?: readonly DesignerReference[]
  examplePrompt?: string
  examplePrompts?: Partial<Record<"en-US" | "es-MX" | "ja-JP", string>>
}
type Market = {
  region: { id: string; currency_code: string }
  product_ids: readonly string[]
  localized_media?: Record<string, Record<string, string[]>>
  product_content?: Record<string, Record<string, Record<string, unknown>>>
  product_designer?: Record<string, Designer | null>
  category_groups?: readonly { handle: string; name: string; productHandles: string[] }[]
  category_content?: Record<string, {
    label: string
    locales: Record<string, { label: string; seoTitle: string; description: string }>
  }>
}

export function backendCatalogPreviewEnabled(value: string | undefined) {
  return value === "1"
}

function variantInventory(variant: Variant) {
  if (variant.manage_inventory === false) return "not_tracked"
  if (variant.manage_inventory !== true) return "unknown"
  if (typeof variant.inventory_quantity === "number" && Number.isFinite(variant.inventory_quantity) && variant.inventory_quantity > 0) return "in_stock"
  if (variant.allow_backorder === true) return "backorder_allowed"
  if (typeof variant.inventory_quantity !== "number" || !Number.isFinite(variant.inventory_quantity)) return "unknown"
  return "out_of_stock"
}

function marketPrice(price: Price | null | undefined, currency: string) {
  const amount = price?.calculated_amount
  return typeof amount === "number" && Number.isFinite(amount) && amount >= 0 &&
    price?.currency_code?.toLowerCase() === currency ? { amount, currency_code: currency } : null
}

function usableMediaUrl(value: string | null | undefined): value is string {
  if (!value || value.trim() !== value || value.includes("\\")) return false
  if (value.startsWith("/") && !value.startsWith("//")) return true
  try {
    const url = new URL(value)
    const host = url.hostname.toLowerCase()
    return url.protocol === "https:" && !url.username && !url.password &&
      !/(^|\.)(localhost|local)$/.test(host) &&
      !/^(?:0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|\[)/.test(host)
  } catch {
    return false
  }
}

export function projectBackendCatalog(
  market: Market,
  entries: readonly Product[],
  context: { country: string; locale: string; mediaCountry: string }
) {
  const eligibleIds = new Set(market.product_ids)
  const currency = market.region.currency_code.toLowerCase()
  const seen = new Set<string>()
  const products = entries.flatMap((product) => {
    if (!product.handle || !eligibleIds.has(product.id) || seen.has(product.id)) return []
    seen.add(product.id)
    const media = Array.from(new Set([
      ...(market.localized_media?.[product.id]?.[context.mediaCountry] ?? []),
      product.thumbnail,
      ...(product.images ?? []).map((image) => image.url),
    ].filter(usableMediaUrl)))
    const designer = market.product_designer?.[product.id] ?? null
    const optionLabels = new Map((product.options ?? []).map(({ id, title }) => [id, title]))
    const variants = (product.variants ?? []).map((variant) => ({
      id: variant.id,
      title: variant.title ?? null,
      options: (variant.options ?? []).flatMap((option) => option && typeof option.value === "string" ? [{
        id: option.option_id ?? null, label: option.option?.title ?? optionLabels.get(option.option_id ?? "") ?? null, value: option.value,
      }] : []),
      price: marketPrice(variant.calculated_price, currency),
      inventory: variantInventory(variant),
    }))
    const amounts = variants.flatMap(({ price }) => price ? [price.amount] : [])
    return [{
      id: product.id,
      handle: product.handle,
      title: product.title,
      subtitle: product.subtitle ?? null,
      description: product.description ?? null,
      categories: (product.categories ?? []).flatMap(({ handle }) => handle ? [handle] : []),
      media,
      content: market.product_content?.[product.id]?.[context.locale] ?? {},
      designer: designer ? {
        enabled: designer.enabled,
        legacyProfile: designer.legacyProfile ?? null,
        mode: designer.mode,
        placements: designer.placements,
        galleryUrls: (designer.galleryUrls ?? []).filter(usableMediaUrl),
        references: (designer.references ?? []).flatMap((reference) => usableMediaUrl(reference.baseImageUrl) ? [{
          color: reference.color, size: reference.size, side: reference.side, baseImageUrl: reference.baseImageUrl,
          printAreaImageUrl: usableMediaUrl(reference.printAreaImageUrl) ? reference.printAreaImageUrl : null,
        }] : []),
        examplePrompt: designer.examplePrompt ?? null,
        examplePrompts: designer.examplePrompts ?? {},
      } : null,
      variants,
      price_range: amounts.length ? { min: Math.min(...amounts), max: Math.max(...amounts), currency_code: currency } : null,
    }]
  })
  const handles = new Set(products.map(({ handle }) => handle))
  return {
    schema_version: "backend-catalog-v1",
    country: context.country,
    locale: context.locale,
    currency_code: currency,
    categories: (market.category_groups ?? []).map((group) => {
      const configured = market.category_content?.[group.handle]
      const localized = configured?.locales[context.locale]
      return {
        handle: group.handle,
        label: localized?.label || configured?.label || group.name,
        description: localized?.description ?? "",
        seo_title: localized?.seoTitle ?? "",
        product_handles: Array.from(new Set(group.productHandles.filter((handle) => handles.has(handle)))),
      }
    }),
    products,
    diagnostics: { market_product_count: eligibleIds.size, returned_product_count: products.length },
  }
}
