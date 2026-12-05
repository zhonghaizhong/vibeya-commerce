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
  const key = `${handle} ${title}`.toLowerCase()
  if (key.includes("organizer-pouch") || key.includes("pouch set")) return "Small pouch (LEFT): Create a small cluster of delicate crescent moons and stars in muted champagne gold. Large pouch (RIGHT): Create a refined moonlit botanical garden with fine leaves and tiny blossoms in coordinated navy and champagne gold. Keep each distinct composition only on its assigned pouch; print directly on the clear PVC with no white background."
  if (key.includes("backpack")) return "Create a playful custom backpack print with a friendly animal adventurer, a few bold travel icons, and a short upbeat phrase. Keep the artwork on the printable bag panel only; preserve clear panels, straps, zippers, mesh, and hardware."
  if (key.includes("drawstring gym bag") || key.includes("gym bag")) return "Create a dynamic gym-bag design with a bold basketball, lightning-shaped motion lines, and a short sporty phrase. Apply it across the printable fabric areas while keeping straps, mesh pockets, zippers, and shoe compartment details clear."
  if (key.includes("tumbler")) return "Create a cohesive full-wrap design of tiny midnight garden flowers, fireflies, and a crescent moon in deep navy, teal, and warm gold. Continue the pattern smoothly around the whole tumbler; keep the lid and rim clean."
  if (key.includes("bath mat")) return "Create a cheerful full-surface bath mat illustration of a sleepy duck floating among soft blue bubbles and small daisies. Fill the printable face edge to edge and keep the complete design inside the mat shape."
  if (key.includes("flannel throw") || key.includes("blanket")) return "Create a cozy full-front blanket illustration of a small fox curled beneath a starry night sky, using warm rust, cream, and muted blue. Let the artwork fill the visible blanket face naturally."
  if (key.includes("basketball uniform")) return "Jersey front: Add a bold basketball emblem and the number 24. Jersey back: Add a coordinated player name and number 24. Shorts: Add matching side graphics. Keep each instruction on its assigned uniform panel."
  if (key.includes("beanie")) return "Create a compact mountain-and-pine emblem with a small sunrise in warm orange and cream. Keep the full design inside the front cuff print area; leave the crown and back plain."
  if (key.includes("metal bottle cap") || key.includes("wall sign")) return "Create a playful set of distinct animal portraits in a retro tattoo-flash style. For multiple signs, assign one portrait to each piece in the selected layout and keep every design inside its round face."
  if (key.includes("wallet")) return "Create a refined vintage botanical illustration with a small golden moth and fine cream linework. Keep the artwork on the requested wallet panel only and preserve the black leather texture, border, and stitching."
  if (key.includes("apron")) return "Create a fun kitchen illustration of a confident little tomato chef with herbs and the phrase “SAUCE BOSS”. Print only in the marked bib area, with no added white background; leave straps, pockets, and the rest of the apron unchanged."
  if (key.includes("shower curtain")) return "Create a calm full-surface coastal scene with blue waves, small seashells, and soft sunrise colors. Extend the pattern across the printable curtain panel while keeping the hem and hanging hardware clear."
  if (key.includes("baseball cap") || key.includes("denim cap")) return "Create a compact embroidered-look mountain badge with a crescent moon and pine trees in cream and muted gold. Keep the artwork within the marked front crown panel and leave the brim and seams unchanged."
  if (key.includes("tankini")) return "Create a coordinated tropical leaf print in deep teal, coral, and sand. Adapt the same motif to the top and shorts while preserving their trim, seams, and separate garment shapes."
  if (key.includes("yoga set")) return "Create a coordinated matte-fabric yoga set print with an abstract blue sunburst and fine navy botanical marks. Adapt the motif across the top and shorts, preserving black binding, seams, and the real garment proportions."
  if (key.includes("hoodie")) return "Create a bold but clean celestial design with a small crescent moon, scattered stars, and the phrase “OWN YOUR ENERGY”. Keep all artwork inside the selected print area and preserve the washed fabric, seams, hood, and pocket."
  if (key.includes("long sleeve tee") || key.includes("tee")) return "Create a cheerful retro camping illustration with a tiny fox, a crescent moon, and the phrase “TAKE THE SCENIC ROUTE”. Keep the artwork inside the selected print area and preserve the shirt fabric and seams."
  return `Create an original, product-appropriate custom design for ${title || handle}. Follow the selected print placement and keep all artwork inside its printable area; preserve the product's material, color, construction, and unprinted parts.`
}

export function getDefaultVibeyaProductExamples(handle: string, title = "") {
  const key = `${handle} ${title}`.toLowerCase()
  const examples: Record<string, [string, string, string]> = {
    "organizer-pouch": [
      "Small pouch (LEFT): Create a small cluster of delicate crescent moons and stars in muted champagne gold. Large pouch (RIGHT): Create a refined moonlit botanical garden with fine leaves and tiny blossoms in coordinated navy and champagne gold. Keep each distinct composition only on its assigned pouch; print directly on the clear PVC with no white background.",
      "Bolsa pequeña (IZQUIERDA): crea un pequeño conjunto de lunas crecientes y estrellas delicadas en dorado champán suave. Bolsa grande (DERECHA): crea un jardín botánico bajo la luz de la luna, con hojas finas y flores pequeñas en azul marino y dorado champán. Mantén cada composición únicamente en la bolsa indicada e imprime directamente sobre el PVC transparente, sin fondo blanco.",
      "小さいポーチ（左）：シャンパンゴールドの繊細な三日月と星を、小さくまとまった構図で描く。大きいポーチ（右）：ネイビーとシャンパンゴールドで、細い葉と小花のある上品な月夜の植物園を描く。それぞれの構図は指定されたポーチだけに配置し、白い背景を加えず透明PVCに直接印刷する。",
    ],
    backpack: [
      "Create a playful custom backpack print with a friendly animal adventurer, a few bold travel icons, and a short upbeat phrase. Keep the artwork on the printable bag panel only; preserve clear panels, straps, zippers, mesh, and hardware.",
      "Crea un diseño divertido para una mochila con un simpático animal aventurero, algunos iconos de viaje llamativos y una frase breve y alegre. Mantén el diseño solo en el panel imprimible; conserva transparentes los paneles y sin cambios las correas, cremalleras, malla y herrajes.",
      "親しみやすい動物の冒険家、目を引く旅行アイコン、短く前向きな言葉を組み合わせた楽しいバックパックのデザイン。印刷可能なパネルだけに配置し、透明パネル、ストラップ、ファスナー、メッシュ、金具はそのまま保つ。",
    ],
    "gym bag": [
      "Create a dynamic gym-bag design with a bold basketball, lightning-shaped motion lines, and a short sporty phrase. Apply it across the printable fabric areas while keeping straps, mesh pockets, zippers, and shoe compartment details clear.",
      "Crea un diseño deportivo y dinámico con un balón de básquetbol llamativo, líneas de movimiento en forma de rayo y una frase corta. Aplícalo en las áreas de tela imprimibles y conserva despejados las correas, bolsillos de malla, cierres y el compartimento para zapatos.",
      "存在感のあるバスケットボール、稲妻のようなスピード線、短いスポーツの言葉を組み合わせた躍動感のあるデザイン。印刷可能な生地に配置し、ストラップ、メッシュポケット、ファスナー、シューズ収納部は覆わない。",
    ],
    tumbler: [
      "Create a cohesive full-wrap design of tiny midnight garden flowers, fireflies, and a crescent moon in deep navy, teal, and warm gold. Continue the pattern smoothly around the whole tumbler; keep the lid and rim clean.",
      "Crea un diseño envolvente y armonioso con pequeñas flores de jardín nocturno, luciérnagas y una luna creciente en azul marino, turquesa y dorado cálido. Continúa el patrón alrededor de todo el vaso y deja limpia la tapa y el borde.",
      "深いネイビー、ティール、温かみのあるゴールドで、小さな夜の庭の花、蛍、三日月を描いた一続きの全面デザイン。柄をタンブラー全体に自然につなげ、ふたと縁は無地のままにする。",
    ],
    "bath mat": [
      "Create a cheerful full-surface bath mat illustration of a sleepy duck floating among soft blue bubbles and small daisies. Fill the printable face edge to edge and keep the complete design inside the mat shape.",
      "Crea una ilustración alegre para toda la superficie del tapete: un patito soñoliento entre burbujas azules suaves y pequeñas margaritas. Cubre de borde a borde la zona imprimible y mantén todo el diseño dentro de la forma del tapete.",
      "やわらかな青い泡と小さなデイジーに囲まれて浮かぶ、眠そうなアヒルの全面プリント。印刷面を端まで満たし、柄全体をマットの形の内側に収める。",
    ],
    blanket: [
      "Create a cozy full-front blanket illustration of a small fox curled beneath a starry night sky, using warm rust, cream, and muted blue. Let the artwork fill the visible blanket face naturally.",
      "Crea una ilustración acogedora para el frente de la manta: un zorrito acurrucado bajo un cielo estrellado, con tonos óxido cálido, crema y azul suave. Distribuye el diseño de forma natural por toda la cara visible de la manta.",
      "暖かなラストカラー、クリーム、落ち着いたブルーで、星空の下で丸くなる小さなキツネを描いたブランケット前面のデザイン。見えている面を自然に覆う。",
    ],
    "basketball uniform": [
      "Jersey front: Add a bold basketball emblem and the number 24. Jersey back: Add a coordinated player name and number 24. Shorts: Add matching side graphics. Keep each instruction on its assigned uniform panel.",
      "Frente de la camiseta: añade un emblema de básquetbol y el número 24. Espalda: agrega un nombre de jugador y el número 24 a juego. Shorts: incorpora gráficos laterales coordinados. Mantén cada diseño en el panel indicado.",
      "ジャージ前面：目立つバスケットボールのエンブレムと背番号24。背面：統一感のある選手名と背番号24。ショーツ：側面におそろいのグラフィック。それぞれ指定されたパネルにだけ配置する。",
    ],
    beanie: [
      "Create a compact mountain-and-pine emblem with a small sunrise in warm orange and cream. Keep the full design inside the front cuff print area; leave the crown and back plain.",
      "Crea un emblema compacto de montañas y pinos con un pequeño amanecer en naranja cálido y crema. Mantén todo el diseño dentro del área imprimible del doblez frontal; deja lisa la corona y la parte trasera.",
      "温かなオレンジとクリーム色で、小さな朝日と山、松の木をまとめたコンパクトなエンブレム。前面の折り返し部分の印刷範囲内に収め、頭頂部と背面は無地にする。",
    ],
    "wall sign": [
      "Create a playful set of distinct animal portraits in a retro tattoo-flash style. For multiple signs, assign one portrait to each piece in the selected layout and keep every design inside its round face.",
      "Crea una colección divertida de retratos distintos de animales con estilo de tatuaje retro. Si se eligen varias placas, asigna un retrato a cada una según la distribución seleccionada y mantén cada diseño dentro de su cara circular.",
      "レトロなタトゥーフラッシュ風の、個性の異なる動物ポートレートを作成。複数枚の場合は選択した配置に合わせて各プレートに一つずつ割り当て、丸い印刷面の内側に収める。",
    ],
    wallet: [
      "Create a refined vintage botanical illustration with a small golden moth and fine cream linework. Keep the artwork on the requested wallet panel only and preserve the black leather texture, border, and stitching.",
      "Crea una ilustración botánica vintage y elegante con una pequeña polilla dorada y finos trazos color crema. Coloca el diseño solo en el panel solicitado de la cartera y conserva la textura negra, el borde y las costuras.",
      "小さな金色の蛾と繊細なクリーム色の線画を添えた、上品なヴィンテージ植物画。指定された財布のパネルだけに配置し、黒いPUの質感、縁取り、ステッチを保つ。",
    ],
    apron: [
      "Create a fun kitchen illustration of a confident little tomato chef with herbs and the phrase “SAUCE BOSS”. Print only in the marked bib area, with no added white background; leave straps, pockets, and the rest of the apron unchanged.",
      "Crea una ilustración divertida de cocina con un pequeño tomate chef lleno de confianza, hierbas y la frase “SAUCE BOSS”. Imprime solo dentro del área marcada del peto, sin añadir fondo blanco; deja intactos las correas, los bolsillos y el resto del delantal.",
      "自信たっぷりの小さなトマトシェフ、ハーブ、「SAUCE BOSS」の文字を使った楽しいキッチンイラスト。白い背景を追加せず、指定された胸当て部分だけに印刷。ストラップ、ポケット、その他のエプロン部分はそのままにする。",
    ],
    "shower curtain": [
      "Create a calm full-surface coastal scene with blue waves, small seashells, and soft sunrise colors. Extend the pattern across the printable curtain panel while keeping the hem and hanging hardware clear.",
      "Crea una escena costera tranquila para toda la superficie, con olas azules, pequeñas conchas y tonos suaves de amanecer. Extiende el diseño por todo el panel imprimible y deja libres el dobladillo y los herrajes.",
      "青い波、小さな貝殻、柔らかな朝焼け色を使った穏やかな海辺の全面デザイン。印刷可能なカーテンパネル全体に柄を広げ、裾と吊り下げ金具はそのまま保つ。",
    ],
    "baseball cap": [
      "Create a compact embroidered-look mountain badge with a crescent moon and pine trees in cream and muted gold. Keep the artwork within the marked front crown panel and leave the brim and seams unchanged.",
      "Crea un pequeño emblema de montaña con apariencia bordada, una luna creciente y pinos en crema y dorado suave. Mantén el diseño dentro del panel frontal marcado y conserva intactos la visera y las costuras.",
      "クリーム色と落ち着いたゴールドで、三日月と松を添えた刺しゅう風の小さな山のバッジ。前面の指定パネル内に収め、つばと縫い目はそのままにする。",
    ],
    tankini: [
      "Create a coordinated tropical leaf print in deep teal, coral, and sand. Adapt the same motif to the top and shorts while preserving their trim, seams, and separate garment shapes.",
      "Crea un estampado tropical coordinado de hojas en turquesa profundo, coral y arena. Adapta el mismo motivo al top y al short, conservando sus ribetes, costuras y formas independientes.",
      "深いティール、コーラル、サンドカラーの葉を使った統一感のあるトロピカル柄。同じモチーフをトップスとショーツに展開し、縁取り、縫い目、それぞれの形を保つ。",
    ],
    "yoga set": [
      "Create a coordinated matte-fabric yoga set print with an abstract blue sunburst and fine navy botanical marks. Adapt the motif across the top and shorts, preserving black binding, seams, and the real garment proportions.",
      "Crea un estampado coordinado para el conjunto de yoga mate, con un sol abstracto azul y finos detalles botánicos azul marino. Adapta el motivo al top y al short, conservando el ribete negro, las costuras y las proporciones reales.",
      "青い抽象的なサンバーストと細かなネイビーの植物模様を組み合わせた、マットなヨガセット用の統一デザイン。トップスとショーツに柄を展開し、黒いパイピング、縫い目、実際の比率を保つ。",
    ],
    hoodie: [
      "Create a bold but clean celestial design with a small crescent moon, scattered stars, and the phrase “OWN YOUR ENERGY”. Keep all artwork inside the selected print area and preserve the washed fabric, seams, hood, and pocket.",
      "Crea un diseño celestial llamativo y limpio con una pequeña luna creciente, estrellas dispersas y la frase “OWN YOUR ENERGY”. Mantén todo dentro del área de impresión seleccionada y conserva la tela lavada, las costuras, la capucha y el bolsillo.",
      "小さな三日月、散りばめた星、「OWN YOUR ENERGY」の言葉を使った、印象的ですっきりした天体デザイン。選択した印刷範囲に収め、ウォッシュ加工の生地、縫い目、フード、ポケットを保つ。",
    ],
    tee: [
      "Create a cheerful retro camping illustration with a tiny fox, a crescent moon, and the phrase “TAKE THE SCENIC ROUTE”. Keep the artwork inside the selected print area and preserve the shirt fabric and seams.",
      "Crea una alegre ilustración retro de campamento con un zorrito, una luna creciente y la frase “TAKE THE SCENIC ROUTE”. Mantén el diseño dentro del área de impresión seleccionada y conserva la tela y las costuras de la camiseta.",
      "小さなキツネ、三日月、「TAKE THE SCENIC ROUTE」の言葉を添えた、明るいレトロなキャンプイラスト。選択した印刷範囲内に収め、Tシャツの生地と縫い目を保つ。",
    ],
  }
  const category = key.includes("hoodie") || key.includes("sweatshirt")
    ? "hoodie"
    : Object.keys(examples).find((candidate) => key.includes(candidate))
  const values = examples[category ?? "tee"]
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
