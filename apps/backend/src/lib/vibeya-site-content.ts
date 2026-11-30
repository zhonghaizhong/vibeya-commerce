export const VIBEYA_SITE_CONTENT_METADATA_KEY = "vibeya_site_content"

export const VIBEYA_SITE_CONTENT_LOCALES = ["en-US", "en-CA", "ja-JP", "es-MX"] as const
export type VibeyaSiteContentLocale = (typeof VIBEYA_SITE_CONTENT_LOCALES)[number]

export const VIBEYA_HOME_CONTENT_FIELDS = [
  "heroEyebrow",
  "heroTitleFirstLine",
  "heroTitleSecondLine",
  "heroTitleAccent",
  "heroDescription",
  "heroPrimaryCta",
  "heroSecondaryCta",
  "heroFeatureOne",
  "heroFeatureTwo",
  "heroFeatureThree",
  "heroImageUrl",
  "heroImageAlt",
  "stepsTitleFirstLine",
  "stepsTitleSecondLine",
  "stepOneTitle",
  "stepOneDescription",
  "stepTwoTitle",
  "stepTwoDescription",
  "stepThreeTitle",
  "stepThreeDescription",
  "productsEyebrow",
  "productsTitleFirstLine",
  "productsTitleSecondLine",
  "productsCalloutLink",
  "ideaEyebrow",
  "ideaTitle",
  "ideaDescription",
  "footerDescription",
  "footerTagline",
] as const

export type VibeyaHomeContentField = (typeof VIBEYA_HOME_CONTENT_FIELDS)[number]
export type VibeyaHomeContentCopy = Partial<Record<VibeyaHomeContentField, string>>
export type VibeyaSiteContent = Partial<Record<VibeyaSiteContentLocale, VibeyaHomeContentCopy>>

const MAX_FIELD_LENGTH = 1000

export function isVibeyaSiteContentLocale(value: unknown): value is VibeyaSiteContentLocale {
  return typeof value === "string" && (VIBEYA_SITE_CONTENT_LOCALES as readonly string[]).includes(value)
}

export function normalizeVibeyaHomeContentCopy(value: unknown): VibeyaHomeContentCopy {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {}
  const input = value as Record<string, unknown>
  return Object.fromEntries(VIBEYA_HOME_CONTENT_FIELDS.flatMap((field) => {
    const raw = input[field]
    if (typeof raw !== "string") return []
    const text = raw.trim().slice(0, MAX_FIELD_LENGTH)
    if (!text) return []
    if (field === "heroImageUrl" && !(/^https:\/\//i.test(text) || text.startsWith("/"))) return []
    return [[field, text]]
  })) as VibeyaHomeContentCopy
}

export function normalizeVibeyaSiteContent(value: unknown): VibeyaSiteContent {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {}
  const input = value as Record<string, unknown>
  return Object.fromEntries(VIBEYA_SITE_CONTENT_LOCALES.flatMap((locale) => {
    const raw = input[locale]
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return []
    const copy = normalizeVibeyaHomeContentCopy(raw)
    return Object.keys(copy).length ? [[locale, copy]] : []
  })) as VibeyaSiteContent
}
