export const VIBEYA_INSPIRATION_TAXONOMY_METADATA_KEY = "vibeya_inspiration_taxonomy"

export type VibeyaInspirationFacet = "product" | "pattern" | "style"
export type VibeyaInspirationFilterGroup = { value: string; labels: Partial<Record<"en-US" | "en-CA" | "es-MX" | "ja-JP", string>> }
export type VibeyaInspirationFacetOption = {
  value: string
  labels: Partial<Record<"en-US" | "en-CA" | "es-MX" | "ja-JP", string>>
  group: string
}
export type VibeyaInspirationTaxonomy = Record<VibeyaInspirationFacet, VibeyaInspirationFacetOption[]> & {
  groups: Record<VibeyaInspirationFacet, VibeyaInspirationFilterGroup[]>
}

export const DEFAULT_VIBEYA_INSPIRATION_FILTER_GROUPS: Record<VibeyaInspirationFacet, VibeyaInspirationFilterGroup[]> = {
  product: [
    { value: "custom-clothing", labels: { "en-US": "Custom Clothing", "en-CA": "Custom Clothing", "es-MX": "Ropa personalizada", "ja-JP": "カスタムウェア" } },
    { value: "custom-tumblers", labels: { "en-US": "Custom Tumblers", "en-CA": "Custom Tumblers", "es-MX": "Vasos personalizados", "ja-JP": "カスタムタンブラー" } },
    { value: "custom-home-bath", labels: { "en-US": "Custom Home & Bath", "en-CA": "Custom Home & Bath", "es-MX": "Hogar y baño personalizados", "ja-JP": "カスタムホーム・バス" } },
    { value: "custom-kitchen-dining", labels: { "en-US": "Custom Kitchen & Dining", "en-CA": "Custom Kitchen & Dining", "es-MX": "Cocina y comedor personalizados", "ja-JP": "カスタムキッチン・ダイニング" } },
    { value: "custom-hats", labels: { "en-US": "Custom Hats", "en-CA": "Custom Hats", "es-MX": "Gorras y gorros personalizados", "ja-JP": "カスタム帽子" } },
    { value: "custom-wall-decor", labels: { "en-US": "Custom Wall Decor", "en-CA": "Custom Wall Decor", "es-MX": "Decoración de pared personalizada", "ja-JP": "カスタムウォールデコ" } },
    { value: "custom-bags", labels: { "en-US": "Custom Bags", "en-CA": "Custom Bags", "es-MX": "Bolsas personalizadas", "ja-JP": "カスタムバッグ" } },
  ],
  pattern: [
    { value: "animals-nature", labels: { "en-US": "Animals & Nature", "en-CA": "Animals & Nature", "es-MX": "Animales y naturaleza", "ja-JP": "動物・自然" } },
    { value: "sports-games", labels: { "en-US": "Sports & Games", "en-CA": "Sports & Games", "es-MX": "Deportes y juegos", "ja-JP": "スポーツ・ゲーム" } },
    { value: "botanical-celestial", labels: { "en-US": "Botanical & Celestial", "en-CA": "Botanical & Celestial", "es-MX": "Botánica y celestial", "ja-JP": "植物・天体" } },
    { value: "food-drink", labels: { "en-US": "Food & Drink", "en-CA": "Food & Drink", "es-MX": "Comida y bebida", "ja-JP": "食べ物・飲み物" } },
    { value: "typography-humor", labels: { "en-US": "Typography & Humor", "en-CA": "Typography & Humor", "es-MX": "Tipografía y humor", "ja-JP": "文字・ユーモア" } },
    { value: "americana-flags", labels: { "en-US": "Americana & Flags", "en-CA": "Americana & Flags", "es-MX": "Estilo americano y banderas", "ja-JP": "アメリカン・フラッグ" } },
    { value: "music-pop-culture", labels: { "en-US": "Music & Pop Culture", "en-CA": "Music & Pop Culture", "es-MX": "Música y cultura pop", "ja-JP": "音楽・ポップカルチャー" } },
    { value: "other", labels: { "en-US": "Other Patterns", "en-CA": "Other Patterns", "es-MX": "Otros patrones", "ja-JP": "その他の柄" } },
  ],
  style: [
    { value: "playful-whimsical", labels: { "en-US": "Playful & Whimsical", "en-CA": "Playful & Whimsical", "es-MX": "Divertido y caprichoso", "ja-JP": "遊び心・ファンタジー" } },
    { value: "streetwear-graphic", labels: { "en-US": "Streetwear & Graphic", "en-CA": "Streetwear & Graphic", "es-MX": "Urbano y gráfico", "ja-JP": "ストリート・グラフィック" } },
    { value: "cozy-home", labels: { "en-US": "Cozy & Home", "en-CA": "Cozy & Home", "es-MX": "Hogar acogedor", "ja-JP": "くつろぎ・ホーム" } },
    { value: "retro-vintage", labels: { "en-US": "Retro & Vintage", "en-CA": "Retro & Vintage", "es-MX": "Retro y vintage", "ja-JP": "レトロ・ヴィンテージ" } },
    { value: "sporty-active", labels: { "en-US": "Sporty & Active", "en-CA": "Sporty & Active", "es-MX": "Deportivo y activo", "ja-JP": "スポーツ・アクティブ" } },
    { value: "nature-inspired", labels: { "en-US": "Nature-Inspired", "en-CA": "Nature-Inspired", "es-MX": "Inspirado en la naturaleza", "ja-JP": "自然モチーフ" } },
    { value: "other", labels: { "en-US": "Other Styles", "en-CA": "Other Styles", "es-MX": "Otros estilos", "ja-JP": "その他のスタイル" } },
  ],
}

export const VIBEYA_INSPIRATION_FILTER_GROUPS = DEFAULT_VIBEYA_INSPIRATION_FILTER_GROUPS

const DEFAULT_GROUP_BY_VALUE: Record<VibeyaInspirationFacet, Record<string, string>> = {
  product: { "long-sleeve": "custom-clothing", hoodie: "custom-clothing", tumbler: "custom-tumblers", "bath-mat": "custom-home-bath", blanket: "custom-home-bath", beanie: "custom-hats", "shower-curtain": "custom-home-bath", tankini: "custom-clothing", "basketball-uniform": "custom-clothing", apron: "custom-kitchen-dining", "metal-sign": "custom-wall-decor", "baseball-cap": "custom-hats", "yoga-set": "custom-clothing", "clear-backpack": "custom-bags", "clear-pvc-backpack": "custom-bags", "custom-clear-pvc-backpack": "custom-bags", "drawstring-gym-bag": "custom-bags", "gym-bag": "custom-bags", "custom-gym-bags": "custom-bags", wallet: "custom-bags", "custom-wallet": "custom-bags", "cosmetic-pouch-set": "custom-bags", "phone-pouch": "custom-bags", tote: "custom-bags" },
  pattern: { skeleton: "typography-humor", "botanical-celestial": "botanical-celestial", "mushroom-night-garden": "botanical-celestial", animal: "animals-nature", penguin: "animals-nature", cat: "animals-nature", "rubber-duck": "animals-nature", "sleepy-sheep": "animals-nature", "sports-typography": "sports-games", "basketball-court": "sports-games", "tomato-chef": "food-drink", raccoon: "animals-nature", flag: "americana-flags", typography: "typography-humor" },
  style: { "street-graffiti": "streetwear-graphic", "nature-streetwear": "nature-inspired", "retro-whimsical": "retro-vintage", "playful-whimsy": "playful-whimsical", "cozy-humor": "cozy-home", streetwear: "streetwear-graphic", "cozy-cute": "cozy-home", funny: "playful-whimsical", "youth-sports": "sporty-active", "retro-bar": "retro-vintage", "retro-americana": "retro-vintage", "playful-activewear": "sporty-active" },
}

const localizedLabels: Record<VibeyaInspirationFacet, { "ja-JP": Record<string, string>; "es-MX": Record<string, string> }> = {
  product: {
    "ja-JP": { "long-sleeve": "カスタム長袖Tシャツ", hoodie: "ヴィンテージウォッシュパーカー", tumbler: "20オンスタンブラー", "bath-mat": "カスタムバスマット", blanket: "カスタムフランネルブランケット", beanie: "カスタムニット帽", "shower-curtain": "カスタムシャワーカーテン", tankini: "カスタムタンキニ水着セット", "basketball-uniform": "子ども用バスケットボールユニフォーム", apron: "カスタムエプロン", "metal-sign": "カスタムメタルウォールサイン", "baseball-cap": "カスタムウォッシュドデニムキャップ", "yoga-set": "レディース ヨガウェア セット", wallet: "カスタムウォレット", "gym-bag": "カスタムジムバッグ", "clear-backpack": "カスタムクリアPVCバックパック", "cosmetic-pouch-set": "カスタムクリアコスメポーチセット", "phone-pouch": "カスタムネオプレンスマホポーチ" },
    "es-MX": { "long-sleeve": "Playera personalizada de manga larga", hoodie: "Sudadera vintage", tumbler: "Vaso térmico de 20 oz", "bath-mat": "Tapete de baño personalizado", blanket: "Manta de franela personalizada", beanie: "Gorro tejido personalizado", "shower-curtain": "Cortina de baño personalizada", tankini: "Conjunto tankini personalizado", "basketball-uniform": "Uniforme de básquetbol infantil", apron: "Delantal personalizado", "metal-sign": "Letrero metálico personalizado", "baseball-cap": "Gorra de mezclilla lavada personalizada", "yoga-set": "Conjunto de yoga para mujer", wallet: "Cartera personalizada", "gym-bag": "Bolsas de gimnasio personalizadas", "clear-backpack": "Mochila de PVC transparente personalizada", "cosmetic-pouch-set": "Set de neceseres cosméticos transparentes personalizados", "phone-pouch": "Funda personalizada de neopreno para celular" },
  },
  pattern: {
    "ja-JP": { skeleton: "ユーモアのあるスケルトン", "botanical-celestial": "植物と天体", animal: "動物柄", penguin: "無表情なペンギン", cat: "猫・バスタブ・泡", "rubber-duck": "アヒルと泡", "sleepy-sheep": "眠る羊", "sports-typography": "スポーツ文字デザイン", "tomato-chef": "トマトシェフ", raccoon: "アライグマ", flag: "アメリカ国旗", typography: "眠そうな猫と大胆な文字" },
    "es-MX": { skeleton: "Esqueleto divertido", "botanical-celestial": "Botánico y celestial", animal: "Estampado de animales", penguin: "Pingüino inexpresivo", cat: "Gatos, tina y burbujas", "rubber-duck": "Pato de goma y burbujas", "sleepy-sheep": "Ovejas dormidas", "sports-typography": "Tipografía deportiva", "tomato-chef": "Chef de tomate", raccoon: "Mapache", flag: "Bandera estadounidense", typography: "Gato soñoliento y letras llamativas" },
  },
  style: {
    "ja-JP": { "street-graffiti": "ストリートグラフィティ／リラックスムード", "nature-streetwear": "自然モチーフのストリートウェア", "retro-whimsical": "レトロで遊び心のあるスタイル", "playful-whimsy": "遊び心のあるバスルーム装飾", "cozy-humor": "くつろぎとユーモア", streetwear: "ストリートウェア", "cozy-cute": "心地よくかわいいデザイン", funny: "ユーモラスなグラフィック水着", "youth-sports": "ユーススポーツ／クラシックなバーシティスタイル", "retro-bar": "レトロなバーインテリア", "retro-americana": "レトロなアメリカンスタイル", "playful-activewear": "遊び心のあるアクティブウェア" },
    "es-MX": { "street-graffiti": "Grafiti urbano y estilo relajado", "nature-streetwear": "Moda urbana inspirada en la naturaleza", "retro-whimsical": "Estilo retro y divertido", "playful-whimsy": "Decoración alegre para el baño", "cozy-humor": "Humor acogedor", streetwear: "Moda urbana", "cozy-cute": "Acogedor, tierno y divertido", funny: "Estampado divertido para traje de baño", "youth-sports": "Deporte juvenil y estilo universitario clásico", "retro-bar": "Decoración retro para bar", "retro-americana": "Estilo americano retro", "playful-activewear": "Ropa deportiva alegre y divertida" },
  },
}

const options = (facet: VibeyaInspirationFacet, entries: Array<[string, string]>): VibeyaInspirationFacetOption[] => entries.map(([value, label]) => ({
  value,
  labels: { "en-US": label, "en-CA": label, "ja-JP": localizedLabels[facet]["ja-JP"][value], "es-MX": localizedLabels[facet]["es-MX"][value] },
  group: DEFAULT_GROUP_BY_VALUE[facet][value] || "other",
}))

export const DEFAULT_VIBEYA_INSPIRATION_TAXONOMY: VibeyaInspirationTaxonomy = {
  groups: DEFAULT_VIBEYA_INSPIRATION_FILTER_GROUPS,
  product: options("product", [
    ["long-sleeve", "Custom Cotton Long Sleeve Tee"],
    ["hoodie", "Washed Vintage Hooded Sweatshirt"],
    ["tumbler", "Custom 20 oz Stainless Steel Tumbler"],
    ["bath-mat", "Custom 3D Optical Illusion Bath Mat"],
    ["blanket", "Custom Flannel Throw Blanket"],
    ["beanie", "Custom Knitted Beanie"],
    ["shower-curtain", "Custom Shower Curtain"],
    ["tankini", "Custom Women's Tankini Swimsuit Set"],
    ["basketball-uniform", "Custom Kids' Basketball Uniform"],
    ["apron", "Custom Prompt-Designed Apron"],
    ["metal-sign", "Custom Metal Bottle Cap Wall Sign"],
    ["baseball-cap", "Custom Washed Denim Baseball Cap"],
    ["yoga-set", "Custom Women's Yoga Set"],
    ["wallet", "Custom Wallet"],
    ["gym-bag", "Custom Gym Bags"],
    ["clear-backpack", "Custom Clear PVC Backpack"],
    ["cosmetic-pouch-set", "Custom Clear Cosmetic Pouch Set"],
    ["phone-pouch", "Custom Neoprene Phone Pouch"],
  ]),
  pattern: options("pattern", [
    ["skeleton", "Skeleton"],
    ["botanical-celestial", "Botanical & Celestial"],
    ["animal", "Animal Print"],
    ["penguin", "Penguin"],
    ["cat", "Cats"],
    ["rubber-duck", "Rubber Duck"],
    ["sleepy-sheep", "Sleep & Dream"],
    ["sports-typography", "Basketball Typography"],
    ["tomato-chef", "Tomato Chef"],
    ["raccoon", "Raccoon"],
    ["flag", "American Flag"],
    ["typography", "Typography"],
  ]),
  style: options("style", [
    ["street-graffiti", "Streetwear & Graffiti"],
    ["nature-streetwear", "Nature-Inspired Streetwear"],
    ["retro-whimsical", "Retro Whimsical"],
    ["playful-whimsy", "Playful & Whimsical"],
    ["cozy-humor", "Cozy Humor"],
    ["streetwear", "Streetwear"],
    ["cozy-cute", "Cozy & Cute"],
    ["funny", "Funny & Humorous"],
    ["youth-sports", "Youth Sports"],
    ["retro-bar", "Retro Bar Decor"],
    ["retro-americana", "Retro Americana"],
    ["playful-activewear", "Playful Activewear"],
  ]),
}

export function normalizeVibeyaInspirationTaxonomy(value: unknown): VibeyaInspirationTaxonomy {
  const source = value && typeof value === "object" ? value as Partial<Record<VibeyaInspirationFacet, unknown>> & { groups?: unknown } : {}
  const locales = ["en-US", "en-CA", "es-MX", "ja-JP"] as const
  const rawGroups = source.groups && typeof source.groups === "object" ? source.groups as Partial<Record<VibeyaInspirationFacet, unknown>> : {}
  const groups = {} as Record<VibeyaInspirationFacet, VibeyaInspirationFilterGroup[]>
  for (const facet of ["product", "pattern", "style"] as const) {
    const rawFacetGroups = Array.isArray(rawGroups[facet]) ? rawGroups[facet] : DEFAULT_VIBEYA_INSPIRATION_FILTER_GROUPS[facet]
    groups[facet] = rawFacetGroups.filter((group): group is Record<string, unknown> => Boolean(group) && typeof group === "object")
      .map((group) => {
        const rawLabels = group.labels && typeof group.labels === "object" ? group.labels as Record<string, unknown> : {}
        const labels: VibeyaInspirationFilterGroup["labels"] = {}
        for (const locale of locales) if (typeof rawLabels[locale] === "string") labels[locale] = rawLabels[locale].trim().slice(0, 160)
        if (!labels["en-US"] && labels["en-CA"]) labels["en-US"] = labels["en-CA"]
        if (!labels["en-CA"] && labels["en-US"]) labels["en-CA"] = labels["en-US"]
        return { value: typeof group.value === "string" ? group.value.trim().toLowerCase() : "", labels }
      })
      .filter((group) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(group.value) && Boolean(group.labels["en-US"]))
      .slice(0, 20)
  }
  const result = { groups } as VibeyaInspirationTaxonomy
  for (const facet of ["product", "pattern", "style"] as const) {
    const rawOptions = Array.isArray(source[facet]) ? source[facet] : DEFAULT_VIBEYA_INSPIRATION_TAXONOMY[facet]
    result[facet] = rawOptions.filter((option): option is Record<string, unknown> => Boolean(option) && typeof option === "object")
      .map((option) => {
        const rawLabels = option.labels && typeof option.labels === "object" ? option.labels as Record<string, unknown> : {}
        const labels: VibeyaInspirationFacetOption["labels"] = {}
        for (const locale of locales) {
          if (typeof rawLabels[locale] === "string") labels[locale] = rawLabels[locale].trim().slice(0, 160)
        }
        if (!labels["en-US"] && labels["en-CA"]) labels["en-US"] = labels["en-CA"]
        if (!labels["en-CA"] && labels["en-US"]) labels["en-CA"] = labels["en-US"]
        const optionValue = typeof option.value === "string" ? option.value.trim().toLowerCase() : ""
        const requestedGroup = typeof option.group === "string" ? option.group.trim().toLowerCase() : ""
        const validGroup = groups[facet].some((group) => group.value === requestedGroup)
        return { value: optionValue, labels, group: validGroup ? requestedGroup : DEFAULT_GROUP_BY_VALUE[facet][optionValue] || groups[facet][0]?.value || "" }
      })
      .filter((option) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(option.value) && Boolean(option.labels["en-US"]))
      .slice(0, 100)
  }
  if (!result.product.some((option) => option.value === "phone-pouch")) {
    const phonePouch = DEFAULT_VIBEYA_INSPIRATION_TAXONOMY.product.find((option) => option.value === "phone-pouch")
    if (phonePouch) result.product.push(phonePouch)
  }
  return result
}

/**
 * Older admin bundles submit facet options without the filter-group definitions.
 * Keep those saves compatible by using the currently configured groups and
 * mapping any legacy group value to a known group before normal validation.
 */
export function addMissingVibeyaInspirationTaxonomyGroups(value: unknown, fallback: VibeyaInspirationTaxonomy): unknown {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value
  const source = value as Record<string, unknown>
  if (Object.prototype.hasOwnProperty.call(source, "groups")) return value

  const candidate: Record<string, unknown> = { ...source, groups: fallback.groups }
  for (const facet of ["product", "pattern", "style"] as const) {
    if (!Array.isArray(source[facet])) continue
    const groups = fallback.groups[facet]
    candidate[facet] = source[facet].map((entry) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) return entry
      const option = entry as Record<string, unknown>
      const requestedGroup = typeof option.group === "string" ? option.group.trim().toLowerCase() : ""
      if (groups.some((group) => group.value === requestedGroup)) return option
      const optionValue = typeof option.value === "string" ? option.value.trim().toLowerCase() : ""
      const defaultOption = DEFAULT_VIBEYA_INSPIRATION_TAXONOMY[facet].find((item) => item.value === optionValue)
      return { ...option, group: defaultOption?.group ?? groups[0]?.value ?? "" }
    })
  }
  return candidate
}

export function isValidVibeyaInspirationTaxonomy(value: unknown): boolean {
  if (!value || typeof value !== "object") return false
  const taxonomy = value as Partial<Record<VibeyaInspirationFacet, unknown>> & { groups?: unknown }
  if (!taxonomy.groups || typeof taxonomy.groups !== "object") return false
  for (const facet of ["product", "pattern", "style"] as const) {
    const rawGroups = (taxonomy.groups as Partial<Record<VibeyaInspirationFacet, unknown>>)[facet]
    if (!Array.isArray(rawGroups) || rawGroups.length > 20 || rawGroups.length === 0) return false
    const groupValues = rawGroups.map((group) => (group as VibeyaInspirationFilterGroup)?.value)
    if (new Set(groupValues).size !== groupValues.length) return false
    if (rawGroups.some((group) => {
      const option = group as VibeyaInspirationFilterGroup
      return !option || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(option.value) || !option.labels || typeof option.labels["en-US"] !== "string" || !option.labels["en-US"].trim()
    })) return false
    if (!Array.isArray(taxonomy[facet]) || taxonomy[facet].length > 100) return false
    const options = taxonomy[facet] as VibeyaInspirationFacetOption[]
    const values = options.map((option) => option?.value)
    if (new Set(values).size !== values.length) return false
    if (options.some((option) => !option || typeof option.value !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(option.value) || !option.labels || typeof option.labels["en-US"] !== "string" || !option.labels["en-US"].trim() || !groupValues.includes(option.group))) return false
  }
  return true
}
