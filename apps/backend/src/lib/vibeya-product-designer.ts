export const VIBEYA_PRODUCT_DESIGNER_METADATA_KEY = "vibeya_product_designer"

export type VibeyaProductDesignerReference = {
  color: string
  size: string
  side: "front" | "back" | "surface"
  baseImageUrl: string
  printAreaImageUrl: string
}

export type VibeyaProductDesignerConfig = {
  enabled: boolean
  legacyProfile?: string
  generationPromptTemplate: string
  examplePrompt: string
  examplePrompts: Record<"en-US" | "es-MX" | "ja-JP", string>
  mode: "front-back" | "full-surface"
  placements: Array<"front" | "back" | "both" | "wrap">
  galleryUrls: string[]
  references: VibeyaProductDesignerReference[]
}

export function getDefaultVibeyaProductExample(handle: string, title = "") {
  return getDefaultVibeyaProductExamples(handle, title)["en-US"]
}

export function getDefaultVibeyaProductExamples(handle: string, title = "") {
  const key = `${handle} ${title}`.toLowerCase()
  const examples: Record<string, [string, string, string]> = {
    "organizer-pouch": [
      "A pair of coordinated celestial botanical illustrations in champagne gold, cream, and deep navy, with delicate crescent moons, fine leaves, tiny blossoms, and scattered stars.",
      "Dos ilustraciones botánicas celestiales coordinadas en dorado champán, crema y azul marino, con lunas crecientes delicadas, hojas finas, flores pequeñas y estrellas dispersas.",
      "シャンパンゴールド、クリーム、ネイビーで描く、三日月や細い葉、小花、散りばめた星を組み合わせた統一感のある天体植物画。",
    ],
    backpack: [
      "A cheerful travel illustration featuring a friendly fox explorer, colorful map icons, and the phrase “WANDER OFTEN” in playful hand lettering.",
      "Una alegre ilustración viajera con un simpático zorro explorador, iconos de mapas coloridos y la frase “WANDER OFTEN” con letras divertidas.",
      "親しみやすいキツネの探検家、カラフルな地図アイコン、「WANDER OFTEN」の楽しい手書き文字を組み合わせた旅のイラスト。",
    ],
    "phone pouch": [
      "A clean retro wildflower illustration with coral blossoms, sage-green leaves, and a few tiny golden dots.",
      "Una ilustración floral retro y limpia con flores color coral, hojas verde salvia y unos pequeños puntos dorados.",
      "コーラル色の花、セージグリーンの葉、小さなゴールドのドットを使った、すっきりしたレトロ調の花柄。",
    ],
    "pencil pouch": [
      "A cheerful stationery pattern with colorful pencils, tiny stars, smiling clouds, and pastel geometric shapes.",
      "Un estampado alegre de papelería con lápices de colores, pequeñas estrellas, nubes sonrientes y formas geométricas en tonos pastel.",
      "カラフルな鉛筆、小さな星、笑顔の雲、パステルカラーの幾何学模様を組み合わせた楽しい文房具柄。",
    ],
    "pet training waist bag": [
      "A cheerful pet-walk pattern with coral paw prints, mint bones, lilac stars, and tiny golden accents on a warm cream background.",
      "Un diseño alegre para paseos con huellas color coral, huesos menta, estrellas lila y pequeños toques dorados sobre un fondo crema cálido.",
      "温かみのあるクリーム色を背景に、コーラル色の足あと、ミント色の骨、ライラック色の星、小さな金色のアクセントを散りばめた、楽しいお散歩柄。",
    ],
    "fanny pack": [
      "A playful retro desert-road illustration with a glowing sunset, a tiny roadside diner, a red camper, cacti, and wildflowers in teal, coral, and warm gold.",
      "Una ilustración retro y alegre de una carretera del desierto con un atardecer brillante, un pequeño restaurante de carretera, una casa rodante roja, cactus y flores silvestres en turquesa, coral y dorado cálido.",
      "輝く夕日、小さなロードサイドダイナー、赤いキャンピングカー、サボテン、野花をティール、コーラル、温かなゴールドで描いた、楽しいレトロな砂漠のロードイラスト。",
    ],
    "waist bag": [
      "A playful retro desert-road illustration with a glowing sunset, a tiny roadside diner, a red camper, cacti, and wildflowers in teal, coral, and warm gold.",
      "Una ilustración retro y alegre de una carretera del desierto con un atardecer brillante, un pequeño restaurante de carretera, una casa rodante roja, cactus y flores silvestres en turquesa, coral y dorado cálido.",
      "輝く夕日、小さなロードサイドダイナー、赤いキャンピングカー、サボテン、野花をティール、コーラル、温かなゴールドで描いた、楽しいレトロな砂漠のロードイラスト。",
    ],
    "gym bag": [
      "A bold basketball, energetic lightning bolts, and the phrase “GAME ON” in a dynamic red, black, and white sports illustration.",
      "Un balón de básquetbol llamativo, rayos llenos de energía y la frase “GAME ON” en una ilustración deportiva dinámica en rojo, negro y blanco.",
      "存在感のあるバスケットボール、勢いのある稲妻、「GAME ON」の文字を赤、黒、白で描いた躍動感のあるスポーツイラスト。",
    ],
    tumbler: [
      "Tiny midnight garden flowers, fireflies, and a crescent moon in deep navy, teal, and warm gold, arranged in a seamless celestial botanical pattern.",
      "Pequeñas flores de jardín nocturno, luciérnagas y una luna creciente en azul marino, turquesa y dorado cálido, en un patrón botánico celestial armonioso.",
      "深いネイビー、ティール、温かなゴールドで描く小さな夜の庭の花、蛍、三日月を組み合わせた、統一感のある天体植物柄。",
    ],
    "bath mat": [
      "A sleepy duck floating among soft blue bubbles and small daisies in a cheerful, whimsical illustration.",
      "Un patito soñoliento entre burbujas azules suaves y pequeñas margaritas en una ilustración alegre y encantadora.",
      "やわらかな青い泡と小さなデイジーに囲まれて浮かぶ、眠そうなアヒルを描いた楽しく愛らしいイラスト。",
    ],
    blanket: [
      "A small fox curled beneath a starry night sky, illustrated in warm rust, cream, and muted blue.",
      "Un zorrito acurrucado bajo un cielo estrellado, ilustrado en tonos óxido cálido, crema y azul suave.",
      "星空の下で丸くなる小さなキツネを、温かなラストカラー、クリーム、落ち着いたブルーで描いたイラスト。",
    ],
    "basketball uniform": [
      "A bold basketball emblem, the number 24, the name “JORDAN,” and dynamic court-line graphics in cobalt blue and orange.",
      "Un emblema llamativo de básquetbol, el número 24, el nombre “JORDAN” y gráficos dinámicos de líneas de cancha en azul cobalto y naranja.",
      "存在感のあるバスケットボールのエンブレム、背番号24、「JORDAN」の名前、コバルトブルーとオレンジのコートライン。",
    ],
    beanie: [
      "A compact mountain-and-pine emblem with a small sunrise in warm orange and cream.",
      "Un emblema compacto de montañas y pinos con un pequeño amanecer en naranja cálido y crema.",
      "温かなオレンジとクリーム色で描く、小さな朝日と山、松の木のコンパクトなエンブレム。",
    ],
    "wall sign": [
      "A playful collection of distinct fox, raven, and tiger portraits in a bold retro tattoo-flash style with cream, red, and black accents.",
      "Una colección divertida de retratos de zorros, cuervos y tigres con estilo retro de tatuaje y detalles en crema, rojo y negro.",
      "キツネ、カラス、トラの個性的なポートレートを、クリーム、赤、黒のアクセントで描いた大胆なレトロタトゥーフラッシュ風。",
    ],
    wallet: [
      "A refined vintage botanical illustration with a small golden moth and delicate cream-colored linework.",
      "Una elegante ilustración botánica vintage con una pequeña polilla dorada y delicados trazos color crema.",
      "小さな金色の蛾と繊細なクリーム色の線画を添えた、上品なヴィンテージ植物画。",
    ],
    apron: [
      "A confident little tomato chef surrounded by herbs, with the phrase “SAUCE BOSS” in playful kitchen lettering.",
      "Un pequeño tomate chef lleno de confianza, rodeado de hierbas y acompañado de la frase “SAUCE BOSS” con letras divertidas.",
      "ハーブに囲まれた自信たっぷりの小さなトマトシェフと、「SAUCE BOSS」の楽しいキッチン文字。",
    ],
    "shower curtain": [
      "A calm coastal scene with blue waves, small seashells, and soft sunrise colors.",
      "Una tranquila escena costera con olas azules, pequeñas conchas y tonos suaves de amanecer.",
      "青い波、小さな貝殻、柔らかな朝焼け色を描いた穏やかな海辺の風景。",
    ],
    "baseball cap": [
      "A compact embroidered-look mountain badge with a crescent moon and pine trees in cream and muted gold.",
      "Un pequeño emblema de montaña con apariencia bordada, una luna creciente y pinos en crema y dorado suave.",
      "クリーム色と落ち着いたゴールドで三日月と松を添えた、刺しゅう風の小さな山のバッジ。",
    ],
    tankini: [
      "A coordinated tropical leaf pattern in deep teal, coral, and sand, with delicate fronds and small hibiscus blooms.",
      "Un patrón tropical coordinado de hojas en turquesa profundo, coral y arena, con hojas delicadas y pequeñas flores de hibisco.",
      "深いティール、コーラル、サンドカラーの葉に、繊細な葉先と小さなハイビスカスを添えた統一感のあるトロピカル柄。",
    ],
    "yoga set": [
      "An abstract blue sunburst surrounded by fine navy botanical linework in a calm, coordinated modern pattern.",
      "Un sol abstracto azul rodeado de finos trazos botánicos azul marino en un patrón moderno y armonioso.",
      "青い抽象的なサンバーストを細かなネイビーの植物線画で囲んだ、落ち着きのある統一感のあるモダン柄。",
    ],
    hoodie: [
      "A bold, clean celestial illustration with a small crescent moon, scattered stars, and the phrase “OWN YOUR ENERGY”.",
      "Una ilustración celestial llamativa y limpia con una pequeña luna creciente, estrellas dispersas y la frase “OWN YOUR ENERGY”.",
      "小さな三日月、散りばめた星、「OWN YOUR ENERGY」の言葉を使った、印象的ですっきりした天体イラスト。",
    ],
    tee: [
      "A cheerful retro camping illustration with a tiny fox, a crescent moon, pine trees, and the phrase “TAKE THE SCENIC ROUTE”.",
      "Una alegre ilustración retro de campamento con un zorrito, una luna creciente, pinos y la frase “TAKE THE SCENIC ROUTE”.",
      "小さなキツネ、三日月、松の木、「TAKE THE SCENIC ROUTE」の言葉を添えた、明るいレトロなキャンプイラスト。",
    ],
    generic: [
      "An original illustration with a bold central motif, complementary colors, and crisp decorative details.",
      "Una ilustración original con un motivo central llamativo, colores complementarios y detalles decorativos definidos.",
      "印象的な中心モチーフ、調和する色彩、繊細な装飾を組み合わせたオリジナルイラスト。",
    ],
  }
  const category = key.includes("pet training waist bag")
    ? "pet training waist bag"
    : key.includes("phone pouch")
    ? "phone pouch"
    : key.includes("pencil pouch") || key.includes("pencil-pouch")
    ? "pencil pouch"
    : key.includes("fanny pack")
    ? "fanny pack"
    : key.includes("waist bag")
    ? "waist bag"
    : key.includes("organizer-pouch") || key.includes("pouch set")
    ? "organizer-pouch"
    : key.includes("drawstring gym bag") || key.includes("gym bag")
    ? "gym bag"
    : key.includes("metal bottle cap")
    ? "wall sign"
    : key.includes("denim cap")
    ? "baseball cap"
    : key.includes("long sleeve tee")
    ? "tee"
    : key.includes("hoodie") || key.includes("sweatshirt")
    ? "hoodie"
    : Object.keys(examples).find((candidate) => key.includes(candidate))
  const values = examples[category ?? "generic"]
  return { "en-US": values[0], "es-MX": values[1], "ja-JP": values[2] }
}

const allowedPlacements = new Set(["front", "back", "both", "wrap"])
const allowedModes = new Set(["front-back", "full-surface"])
const productIdAliases: Record<string, string> = {
  "vibeya-custom-cotton-long-sleeve-tee": "sds-167256",
  "vibeya-washed-vintage-hooded-sweatshirt": "vibeya-washed-hoodie",
  "vibeya-custom-knitted-beanie": "sds-172647",
  "vibeya-custom-20oz-stainless-steel-tumbler": "sds-128646",
  "vibeya-custom-3d-bath-mat": "sds-138708",
  "vibeya-custom-flannel-throw-blanket": "sds-97226",
  "vibeya-custom-prompt-design-apron": "sds-275844",
  "vibeya-custom-shower-curtain": "vibeya-shower-curtain",
  "vibeya-custom-womens-yoga-set": "sds-63823",
  "vibeya-custom-womens-tankini-swimsuit-set": "sds-137892",
  "vibeya-custom-kids-basketball-uniform": "sds-233939",
  "vibeya-custom-metal-bottle-cap-wall-sign": "mg8014061",
  "vibeya-custom-washed-denim-baseball-cap": "mg8012002",
}

const legacyGenerationPromptTemplates: Record<string, string> = {
  "sds-153884": "Create one photorealistic white-background studio preview showing EXACTLY TWO transparent PVC pouches together, front side only, each fully visible at the correct relative sizes. Put the SMALL flat zip pouch on the LEFT and the LARGE handled pouch on the RIGHT, matching the established product layout. Preserve both distinct silhouettes, relative dimensions, clear PVC material, black piping, zippers, seams, hardware, and proportions exactly. The customer's written design brief is the sole authority for all artwork subjects, objects, wording, colors, and theme. Follow each small-pouch and large-pouch assignment exactly; keep each design only on its assigned pouch, never swap, duplicate, merge, or invent motifs. Do not reuse or infer artwork from gallery photos, sample prompts, or previous generations. Never add an unrequested animal, fruit, character, prop, slogan, or decorative element. Print only the requested artwork directly on each clear PVC front panel. Keep unprinted PVC transparent; do not add white fill, a white patch, rectangle, or solid background. Preserve all black trim, zippers, zipper pulls, seams, and hardware without printing on them. Show no extra products, logos, model, or alternate views unless explicitly requested.",
  "sds-167256": "Long-sleeve tee: use the selected front/back print guide as a hard manufacturing boundary. Keep all ink, words, effects, and decorations inside the marked rectangle; preserve the shirt, fabric, color, seams, and unselected sides.",
  "vibeya-washed-hoodie": "Washed hoodie: preserve the selected wash color, garment construction, pocket, hood, seams, and fabric texture. Keep the complete print within the selected marked print region with visible fabric margin; do not print on sleeves, hood, pocket, cuffs, hem, or unselected side.",
  "sds-172647": "Knitted beanie: print only on the marked front folded cuff. Keep the crown, sides, back, knit texture, and selected color unchanged; leave the back view blank.",
  "sds-128646": "Stainless tumbler: apply one continuous full-wrap design across the complete cylindrical body and align it across the front, side, and back views. Keep the lid, straw, metal rim, and bottom edge unprinted.",
  "sds-138708": "Bath mat: cover the complete printable top fabric face edge to edge, including rounded corners. Preserve the mat silhouette, stitching, plush texture, and white photo background; never print outside the mat.",
  "sds-97226": "Flannel throw blanket: apply one continuous full-bleed design to the visible front face only. Preserve the soft flannel texture, natural folds, rectangular shape, and two-hook hanging presentation.",
  "sds-275844": "Apron: the white rectangle in the print-area guide is only a placement mask that marks the printable upper bib. It is not white apron fabric, a sewn patch, a white print background, or part of the artwork. The entire real apron is black; render continuous black fabric beneath and around the design. Print the complete design only inside the guide coordinates, and keep the straps, buckle, ties, seams, lower apron, pockets, and studio background unprinted. Unless the customer explicitly requests a background, use borderless artwork so the black fabric shows through.",
  "vibeya-shower-curtain": "Shower curtain: apply the design only to the printable curtain panel and preserve its selected dimensions, grommets, seams, folds, fabric, and clean hanging product presentation.",
  "sds-63823": "Yoga set: use the same coordinated print across the crop-top front and back and shorts front and back. Preserve the four-view layout, matte stretch-knit texture, black binding, seams, and product construction.",
  "sds-137892": "Tankini set: keep the top and shorts as a matching two-piece set. Apply coordinated artwork only to the marked printable fabric panels; preserve trim, seams, silhouette, fit, and selected color.",
  "sds-233939": "Kids' basketball uniform: preserve the front jersey, back jersey, and shorts layout. Print only on customer-selected marked panels; every unselected panel stays solid in the selected color with no stray marks.",
  "mg8014061": "Metal bottle-cap wall sign: follow the selected piece count and layout exactly. Print only inside each circular face; preserve the black scalloped metal rims and pure-white background.",
  "mg8012002": "Washed denim cap: show one front-facing cap and print only inside the marked front crown panel. Keep the brim, side panels, seams, eyelets, button, closure, and background unprinted.",
}

export function getLegacyVibeyaGenerationPromptTemplate(productId: string) {
  const legacyId = productId === "vibeya-custom-clear-pvc-organizer-pouch-set" ? "sds-153884" : (productIdAliases[productId] ?? productId)
  return legacyGenerationPromptTemplates[legacyId] ?? ""
}

function safeImageUrl(value: unknown) {
  if (typeof value !== "string") return ""
  const url = value.trim()
  if (!url || url.length > 2048) return ""
  if (url.startsWith("/")) return url.startsWith("//") ? "" : url
  try {
    const parsed = new URL(url)
    return parsed.protocol === "https:" ? url : ""
  } catch {
    return ""
  }
}

export function normalizeVibeyaProductDesigner(value: unknown): VibeyaProductDesignerConfig {
  const input = value && typeof value === "object" ? value as Record<string, unknown> : {}
  const placements: VibeyaProductDesignerConfig["placements"] = Array.isArray(input.placements)
    ? [...new Set(input.placements.filter((placement): placement is VibeyaProductDesignerConfig["placements"][number] => typeof placement === "string" && allowedPlacements.has(placement)))]
    : ["front"]
  const references: VibeyaProductDesignerReference[] = Array.isArray(input.references) ? input.references.flatMap((item): VibeyaProductDesignerReference[] => {
    if (!item || typeof item !== "object") return []
    const reference = item as Record<string, unknown>
    const baseImageUrl = safeImageUrl(reference.baseImageUrl)
    if (!baseImageUrl) return []
    return [{
      color: typeof reference.color === "string" ? reference.color.trim().slice(0, 80) : "",
      size: typeof reference.size === "string" ? reference.size.trim().slice(0, 80) : "",
      side: reference.side === "back" || reference.side === "surface" ? reference.side : "front",
      baseImageUrl,
      printAreaImageUrl: safeImageUrl(reference.printAreaImageUrl),
    }]
  }) : []
  return {
    enabled: input.enabled === true,
    ...(typeof input.legacyProfile === "string" && input.legacyProfile ? { legacyProfile: input.legacyProfile.slice(0, 100) } : {}),
    generationPromptTemplate: typeof input.generationPromptTemplate === "string" ? input.generationPromptTemplate.trim().slice(0, 8000) : "",
    examplePrompt: typeof input.examplePrompt === "string" ? input.examplePrompt.trim().slice(0, 1800) : "",
    examplePrompts: {
      "en-US": (typeof (input.examplePrompts as Record<string, unknown> | undefined)?.["en-US"] === "string" ? (input.examplePrompts as Record<string, string>)["en-US"] : typeof input.examplePrompt === "string" ? input.examplePrompt : "").trim().slice(0, 1800),
      "es-MX": (typeof (input.examplePrompts as Record<string, unknown> | undefined)?.["es-MX"] === "string" ? (input.examplePrompts as Record<string, string>)["es-MX"] : "").trim().slice(0, 1800),
      "ja-JP": (typeof (input.examplePrompts as Record<string, unknown> | undefined)?.["ja-JP"] === "string" ? (input.examplePrompts as Record<string, string>)["ja-JP"] : "").trim().slice(0, 1800),
    },
    mode: typeof input.mode === "string" && allowedModes.has(input.mode) ? input.mode as VibeyaProductDesignerConfig["mode"] : "front-back",
    placements,
    galleryUrls: Array.isArray(input.galleryUrls) ? input.galleryUrls.map(safeImageUrl).filter(Boolean).slice(0, 12) : [],
    references: references.slice(0, 100),
  }
}

export function getPublicVibeyaProductDesigner(value: unknown): Omit<VibeyaProductDesignerConfig, "generationPromptTemplate"> {
  const config = normalizeVibeyaProductDesigner(value)
  return {
    enabled: config.enabled,
    ...(config.legacyProfile ? { legacyProfile: config.legacyProfile } : {}),
    examplePrompt: config.examplePrompt,
    examplePrompts: config.examplePrompts,
    mode: config.mode,
    placements: config.placements,
    galleryUrls: config.galleryUrls,
    references: config.references,
  }
}

const asset = (path: string) => `/vibeya/assets/${path}`

/** Snapshot image references used by the existing storefront designer profiles. */
export function getLegacyVibeyaProductDesigner(productId: string): VibeyaProductDesignerConfig | null {
  const legacyId = productIdAliases[productId] ?? productId
  const generationPromptTemplate = getLegacyVibeyaGenerationPromptTemplate(legacyId)
  if (legacyId === "vibeya-custom-clear-pvc-organizer-pouch-set") return normalizeVibeyaProductDesigner({
    enabled: true,
    legacyProfile: legacyId,
    generationPromptTemplate,
    mode: "front-back",
    placements: ["front"],
    references: [{
      color: "Clear",
      size: "One Size",
      side: "front",
      baseImageUrl: asset("products/transparent-storage-pouch-set-153884/en/blank-front-set.jpg"),
      printAreaImageUrl: asset("products/transparent-storage-pouch-set-153884/en/print-area-guide-front-set.jpg"),
    }],
    galleryUrls: [
      "01-hero-custom-cat-mouse.jpg",
      "02-two-piece-dimensions.jpg",
      "03-material-and-hardware.jpg",
      "04-travel-lifestyle.jpg",
      "05-customization-steps.jpg",
      "06-model-lifestyle.jpg",
    ].map((file) => asset(`products/transparent-storage-pouch-set-153884/en/${file}`)),
  })
  const surfacePaths: Record<string, string> = {
    "sds-128646": "products/sds-128646/print-area-reference.png",
    "sds-63823": "products/sds-63823/blank-set-reference-v3.png",
    "sds-97226": "products/sds-97226/blank-print-base.webp",
    "sds-138708": "products/sds-138708/blank-print-base.webp",
    "mg8014061": "products/mg8014061/black/blank-sign-print-area.png",
    "sds-172647": "products/sds-172647/black/beanie-print-area-guide.webp",
    "mg8012002": "products/mg8012002/black/print-area-guide.webp",
    "vibeya-shower-curtain": "products/vibeya-shower-curtain/36x70.8in.webp",
    "sds-137892": "products/mg8011024/swimwear-blank-product-base.png",
  }
  if (surfacePaths[legacyId]) return normalizeVibeyaProductDesigner({
    enabled: true,
    legacyProfile: legacyId,
    generationPromptTemplate,
    mode: "full-surface",
    placements: ["wrap"],
    references: [{ color: "", size: "", side: "surface", baseImageUrl: asset(surfacePaths[legacyId]), printAreaImageUrl: "" }],
  })

  if (legacyId === "sds-275844") return normalizeVibeyaProductDesigner({
    enabled: true, legacyProfile: legacyId, generationPromptTemplate, mode: "front-back", placements: ["front"],
    references: [{ color: "Black", size: "", side: "front", baseImageUrl: asset("products/sds-275844/black/blank-front.png"), printAreaImageUrl: asset("products/sds-275844/black/print-area-guide.png") }],
  })

  if (legacyId === "sds-233939") return normalizeVibeyaProductDesigner({
    enabled: true, legacyProfile: legacyId, generationPromptTemplate, mode: "front-back", placements: ["front", "back", "both"],
    references: ["black", "white", "red", "blue", "yellow"].flatMap((folder, index) => {
      const color = ["Black", "White", "Red", "Sapphire Blue", "Pure yellow"][index]
      return [
        { color, size: "", side: "front", baseImageUrl: asset(`products/sds-233939/${folder}/print-area-front.png`), printAreaImageUrl: asset(`products/sds-233939/${folder}/print-area-front.png`) },
        { color, size: "", side: "back", baseImageUrl: asset(`products/sds-233939/${folder}/print-area-back.png`), printAreaImageUrl: asset(`products/sds-233939/${folder}/print-area-back.png`) },
      ]
    }),
  })

  if (legacyId === "sds-167256" || legacyId === "vibeya-washed-hoodie") {
    const hoodie = legacyId === "vibeya-washed-hoodie"
    const folders = hoodie
      ? [["Khaki", "brown"], ["Gray", "light-gray"], ["Black", "black"], ["Green", "muted-green"], ["Pink", "pink"], ["Purple", "lavender"]]
      : [["Black", "black"], ["White", "white"], ["Red", "red"], ["Gray", "gray"], ["LightGray", "light-gray"], ["Cream", "cream"], ["Navy", "navy"]]
    const base = hoodie ? "products/mg8003077" : "products/sds-167256"
    return normalizeVibeyaProductDesigner({
      enabled: true, legacyProfile: legacyId, generationPromptTemplate, mode: "front-back", placements: ["front", "back", "both"],
      references: folders.flatMap(([color, folder]) => ["front", "back"].map((side) => ({
        color, size: "", side,
        baseImageUrl: asset(`${base}/${folder}/blank-${side}.webp`),
        printAreaImageUrl: asset(`${base}/${folder}/print-zone-${side}.png`),
      }))),
    })
  }
  return null
}
