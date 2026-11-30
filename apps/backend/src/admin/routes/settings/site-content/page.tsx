import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Text } from "@medusajs/ui"
import { useCallback, useEffect, useState } from "react"

type Locale = "en-US" | "en-CA" | "ja-JP" | "es-MX"
type SiteCopy = Record<string, string>
type Content = Partial<Record<Locale, SiteCopy>>

const locales: { value: Locale; label: string }[] = [
  { value: "en-US", label: "美国 · English" },
  { value: "en-CA", label: "加拿大 · English" },
  { value: "ja-JP", label: "日本 · 日本語" },
  { value: "es-MX", label: "墨西哥 · Español" },
]

const groups = [
  { title: "首页主视觉", fields: [
    ["heroEyebrow", "眉题", "THE WORLD IS YOUR CANVAS"],
    ["heroTitleFirstLine", "标题第一行", "CUSTOM PRODUCTS."],
    ["heroTitleSecondLine", "标题第二行", "APPAREL & HOME."],
    ["heroTitleAccent", "标题强调文字", "MADE BY YOU."],
    ["heroDescription", "介绍", "Turn your ideas into one-of-a-kind things. Just describe it, get creative, and make it yours."],
    ["heroPrimaryCta", "主按钮", "START CREATING"],
    ["heroSecondaryCta", "次按钮", "SHOP PRODUCTS"],
    ["heroFeatureOne", "卖点一", "Your imagination leads"],
    ["heroFeatureTwo", "卖点二", "Designed by you"],
    ["heroFeatureThree", "卖点三", "Made to order"],
    ["heroImageUrl", "主视觉图片路径或 HTTPS 地址", "/vibeya/assets/inspiration/home-hero-self-expression-v4.png"],
    ["heroImageAlt", "主视觉图片说明", "Two confident young adults wearing custom VIBEYA graphic apparel and carrying a custom printed tumbler"],
  ] },
  { title: "制作步骤", fields: [
    ["stepsTitleFirstLine", "步骤区标题第一行", "YOUR IDEA."],
    ["stepsTitleSecondLine", "步骤区标题第二行", "THREE EASY STEPS."],
    ["stepOneTitle", "步骤一标题", "1. Describe your idea"],
    ["stepOneDescription", "步骤一说明", "Tell us what you imagine."],
    ["stepTwoTitle", "步骤二标题", "2. Preview & customize"],
    ["stepTwoDescription", "步骤二说明", "See it on your favorite product."],
    ["stepThreeTitle", "步骤三标题", "3. Make it yours"],
    ["stepThreeDescription", "步骤三说明", "Approve it, then we make it."],
  ] },
  { title: "首页商品与灵感区", fields: [
    ["productsEyebrow", "商品区眉题", "PICK YOUR CANVAS"],
    ["productsTitleFirstLine", "商品区标题第一行", "Choose your favorite."],
    ["productsTitleSecondLine", "商品区标题第二行", "Make it original."],
    ["productsCalloutLink", "商品区引导文字", "Not sure? Start with an idea"],
    ["ideaEyebrow", "灵感区眉题", "CREATE WITH WORDS"],
    ["ideaTitle", "灵感区标题", "From a random thought to a real thing."],
    ["ideaDescription", "灵感区介绍", "No design skills required. Just bring your imagination."],
  ] },
  { title: "页脚", fields: [
    ["footerDescription", "品牌介绍", "A place to make things that feel like you. No templates for personality. No rules for imagination."],
    ["footerTagline", "页脚短句", "Designed for expression. Made to be yours."],
  ] },
] as const

const inputClass = "mt-1 w-full rounded-md border border-ui-border-base bg-ui-bg-field px-3 py-2 text-sm text-ui-fg-base outline-none focus:border-ui-border-interactive"

const SiteContentPage = () => {
  const [allContent, setAllContent] = useState<Content>({})
  const [savedContent, setSavedContent] = useState<Content>({})
  const [locale, setLocale] = useState<Locale>("en-US")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const response = await fetch("/admin/vibeya/site-content", { credentials: "same-origin", cache: "no-store" })
      const data = await response.json() as { content?: Content; error?: string }
      if (!response.ok) throw new Error(data.error || "读取首页内容失败。")
      setAllContent(data.content ?? {})
      setSavedContent(data.content ?? {})
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "读取首页内容失败。")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])
  const draft = allContent[locale] ?? {}
  const saved = savedContent[locale] ?? {}
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)

  useEffect(() => {
    if (!dirty) return
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = "" }
    window.addEventListener("beforeunload", warnBeforeLeaving)
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving)
  }, [dirty])

  const update = (field: string, value: string) => {
    setAllContent((current) => ({ ...current, [locale]: { ...(current[locale] ?? {}), [field]: value } }))
  }

  const save = async () => {
    if (!dirty || saving) return
    setSaving(true)
    setError("")
    setMessage("")
    try {
      const response = await fetch("/admin/vibeya/site-content", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, content: draft }),
      })
      const data = await response.json() as { content?: Content; error?: string }
      if (!response.ok) throw new Error(data.error || "保存首页内容失败。")
      setAllContent(data.content ?? {})
      setSavedContent(data.content ?? {})
      setMessage("首页内容已保存，前台会使用新内容；页面布局和样式保持不变。")
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "保存首页内容失败。")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-y-5 pb-24">
      <div>
        <Heading level="h1">首页内容</Heading>
        <Text className="mt-1 text-ui-fg-subtle">只编辑首页显示的文字和主视觉图片。页面排版、颜色、卡片和交互由前台模板控制，不会随文案输入改变。</Text>
      </div>
      {error && <Container className="border border-ui-border-error p-4"><Text className="text-ui-fg-error">{error}</Text></Container>}
      {message && <Container className="border border-ui-border-positive p-4"><Text>{message}</Text></Container>}
      <Container className="p-4">
        <label className="text-sm font-medium text-ui-fg-base">站点语言
          <select className={inputClass} value={locale} onChange={(event) => { setLocale(event.target.value as Locale); setMessage("") }}>
            {locales.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
      </Container>
      {loading ? <Container className="p-5"><Text>正在读取首页内容…</Text></Container> : groups.map((group) => (
        <Container key={group.title} className="p-5">
          <Heading level="h2">{group.title}</Heading>
          <Text size="small" className="mt-1 text-ui-fg-subtle">留空会继续使用网站当前默认内容。</Text>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {group.fields.map(([field, label, placeholder]) => (
              <label key={field} className={`text-sm font-medium text-ui-fg-base ${field.endsWith("Description") ? "md:col-span-2" : ""}`}>
                {label}
                {field.includes("Description") || field === "heroImageAlt" ? (
                  <textarea className={inputClass} rows={field === "heroDescription" || field === "ideaDescription" ? 3 : 2} value={draft[field] ?? ""} onChange={(event) => update(field, event.target.value)} placeholder={placeholder} />
                ) : (
                  <input className={inputClass} value={draft[field] ?? ""} onChange={(event) => update(field, event.target.value)} placeholder={placeholder} />
                )}
              </label>
            ))}
          </div>
        </Container>
      ))}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-ui-border-base bg-ui-bg-base/95 px-5 py-3 shadow-lg backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <Text size="small" className={dirty ? "text-ui-fg-warning" : "text-ui-fg-subtle"}>{dirty ? "有尚未保存的修改" : message || "所有更改已保存"}</Text>
          <button type="button" disabled={saving || loading || !dirty} onClick={() => void save()} className="rounded-md bg-ui-button-inverted px-4 py-2 text-sm font-medium text-ui-fg-on-color disabled:opacity-50">{saving ? "保存中…" : "保存首页内容"}</button>
        </div>
      </div>
    </div>
  )
}

export const config = defineRouteConfig({ label: "首页内容", rank: 0 })

export default SiteContentPage
