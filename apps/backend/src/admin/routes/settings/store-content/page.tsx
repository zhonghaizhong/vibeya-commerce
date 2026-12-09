import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Badge, Container, Heading, Text } from "@medusajs/ui"
import { useCallback, useEffect, useState } from "react"
import { InspirationArticleEditor, InspirationImagePreview, InspirationSeoPreview } from "../../../components/inspiration-article-editor"
import type { VibeyaInspirationFacetOption, VibeyaInspirationFilterGroup, VibeyaInspirationTaxonomy } from "../../../../lib/vibeya-inspiration-taxonomy"

type LocalizedInspiration = { title: string; summary: string; articleBody: string; tags: string[]; image: string; cardImage: string }
type Facet = "product" | "pattern" | "style"
type TaxonomyOption = VibeyaInspirationFacetOption
type Taxonomy = VibeyaInspirationTaxonomy

type Inspiration = {
  id: string
  title: string
  slug: string
  image: string
  cardImage: string
  printImage?: string
  galleryImages?: string[]
  summary: string
  articleBody: string
  useManagedImage: boolean
  product: string
  productHandle?: string
  pattern: string
  style: string
  tags: string[]
  published: boolean
  homeFeatured: boolean
  countryCodes: string[]
  translations?: Partial<Record<"ja-JP" | "es-MX", LocalizedInspiration>>
}

const inputClass = "mt-1 w-full rounded-md border border-ui-border-base bg-ui-bg-field px-3 py-2 text-sm text-ui-fg-base outline-none focus:border-ui-border-interactive"
const labelClass = "text-sm font-medium text-ui-fg-base"
const emptyEntry = (items: Inspiration[]): Inspiration => {
  let suffix = 1
  let id = "new-inspiration"
  while (items.some((item) => item.id === id)) id = `new-inspiration-${++suffix}`
  return { id, title: "", slug: `story.html?inspiration=${id}`, image: "", cardImage: "", summary: "", articleBody: "", useManagedImage: true, product: "", productHandle: "", pattern: "", style: "", tags: [], published: false, homeFeatured: false, countryCodes: ["us"] }
}

const StoreContentPage = () => {
  const [items, setItems] = useState<Inspiration[]>([])
  const [savedItems, setSavedItems] = useState<Inspiration[]>([])
  const [taxonomy, setTaxonomy] = useState<Taxonomy>({ product: [], pattern: [], style: [], groups: { product: [], pattern: [], style: [] } })
  const [savedTaxonomy, setSavedTaxonomy] = useState<Taxonomy>({ product: [], pattern: [], style: [], groups: { product: [], pattern: [], style: [] } })
  const [loading, setLoading] = useState(true)
  const [hasLoaded, setHasLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [uploading, setUploading] = useState("")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft" | "home">("all")
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null)
  const isDirty = hasLoaded && (JSON.stringify(items) !== JSON.stringify(savedItems) || JSON.stringify(taxonomy) !== JSON.stringify(savedTaxonomy))

  const load = useCallback(async () => {
    setLoading(true)
    setHasLoaded(false)
    setError("")
    try {
      const response = await fetch("/admin/vibeya/inspirations", { credentials: "same-origin", cache: "no-store" })
      const data = await response.json() as { inspirations?: Inspiration[]; taxonomy?: Taxonomy; error?: string }
      if (!response.ok) throw new Error(data.error || "读取灵感内容失败。")
      const inspirations = data.inspirations ?? []
      const managedTaxonomy = data.taxonomy ?? { product: [], pattern: [], style: [], groups: { product: [], pattern: [], style: [] } }
      setItems(inspirations)
      setSavedItems(inspirations)
      setTaxonomy(managedTaxonomy)
      setSavedTaxonomy(managedTaxonomy)
      setHasLoaded(true)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "读取灵感内容失败。")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])
  useEffect(() => {
    if (!isDirty) return
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = "" }
    window.addEventListener("beforeunload", warnBeforeLeaving)
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving)
  }, [isDirty])

  const update = (index: number, patch: Partial<Inspiration>) => { if (!saving) setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item)) }
  const updateTaxonomyOption = (facet: Facet, index: number, patch: Partial<TaxonomyOption>) => {
    if (saving) return
    setTaxonomy((current) => ({ ...current, [facet]: current[facet].map((option, optionIndex) => optionIndex === index ? { ...option, ...patch, labels: { ...option.labels, ...patch.labels } } : option) }))
  }
  const updateTaxonomyGroup = (facet: Facet, index: number, patch: Partial<VibeyaInspirationFilterGroup>) => {
    if (saving) return
    setTaxonomy((current) => {
      const previous = current.groups[facet][index]
      const nextGroup = previous ? { ...previous, ...patch, labels: { ...previous.labels, ...patch.labels } } : undefined
      return {
        ...current,
        [facet]: nextGroup && patch.value !== undefined && patch.value !== previous?.value
          ? current[facet].map((option) => option.group === previous?.value ? { ...option, group: patch.value as string } : option)
          : current[facet],
        groups: { ...current.groups, [facet]: current.groups[facet].map((group, groupIndex) => groupIndex === index ? nextGroup ?? group : group) },
      }
    })
  }
  const addTaxonomyGroup = (facet: Facet) => {
    if (saving) return
    const groups = taxonomy.groups[facet]
    if (groups.length >= 20) { setError("每种分类最多维护 20 个前台大类。"); return }
    let suffix = groups.length + 1
    let value = `new-${facet}-${suffix}`
    while (groups.some((group) => group.value === value)) value = `new-${facet}-${++suffix}`
    setTaxonomy((current) => ({ ...current, groups: { ...current.groups, [facet]: [...current.groups[facet], { value, labels: { "en-US": "", "en-CA": "" } }] } }))
  }
  const deleteTaxonomyGroup = (facet: Facet, index: number) => {
    if (saving) return
    const group = taxonomy.groups[facet][index]
    if (!group) return
    if (taxonomy.groups[facet].length <= 1) { setError("每种分类至少保留一个前台大类。"); return }
    if (taxonomy[facet].some((option) => option.group === group.value)) { setError(`请先将使用“${group.labels["en-US"] || group.value}”的细分类移到其他大类，再删除它。`); return }
    setTaxonomy((current) => ({ ...current, groups: { ...current.groups, [facet]: current.groups[facet].filter((_, groupIndex) => groupIndex !== index) } }))
  }
  const addTaxonomyOption = (facet: Facet) => {
    if (saving) return
    let suffix = taxonomy[facet].length + 1
    let value = `new-${facet}-${suffix}`
    while (taxonomy[facet].some((option) => option.value === value)) value = `new-${facet}-${++suffix}`
    setTaxonomy((current) => ({ ...current, [facet]: [...current[facet], { value, labels: { "en-US": "" }, group: current.groups[facet][0]?.value ?? "" }] }))
  }
  const updateTranslation = (index: number, locale: "ja-JP" | "es-MX", patch: Partial<LocalizedInspiration>) => {
    const item = items[index]
    const current = item?.translations?.[locale] ?? { title: "", summary: "", articleBody: "", tags: [], image: "", cardImage: "" }
    update(index, { translations: { ...item?.translations, [locale]: { ...current, ...patch } } })
  }
  const translationComplete = (copy?: LocalizedInspiration) => Boolean(copy?.title.trim() && copy.summary.trim() && copy.articleBody.trim() && copy.tags.length && copy.image.trim() && copy.cardImage.trim())
  const missingMarketTranslation = (item: Inspiration) => {
    const countries = item.countryCodes?.length ? item.countryCodes : ["us"]
    if (countries.includes("jp") && !translationComplete(item.translations?.["ja-JP"])) return "日语"
    if (countries.includes("mx") && !translationComplete(item.translations?.["es-MX"])) return "西班牙语"
    if (countries.includes("*") && !translationComplete(item.translations?.["ja-JP"])) return "日语"
    if (countries.includes("*") && !translationComplete(item.translations?.["es-MX"])) return "西班牙语"
    return ""
  }
  const visibleItems = items.map((item, index) => ({ item, index })).filter(({ item }) => {
    const query = search.trim().toLowerCase()
    const matchesSearch = !query || [item.title, item.id, item.product, item.pattern, item.style, ...item.tags].some((value) => value.toLowerCase().includes(query))
    const matchesStatus = statusFilter === "all" || (statusFilter === "published" && item.published) || (statusFilter === "draft" && !item.published) || (statusFilter === "home" && item.published && item.homeFeatured)
    return matchesSearch && matchesStatus
  })
  const uploadImage = async (index: number, field: "image" | "cardImage", file?: File) => {
    if (!file) return
    if (!file.type.startsWith("image/")) { setError("请选择图片文件。"); return }
    if (file.size > 10 * 1024 * 1024) { setError("图片不能超过 10 MB。"); return }
    setUploading(`${index}-${field}`)
    setError("")
    setMessage("")
    try {
      const form = new FormData()
      form.append("files", file)
      const response = await fetch("/admin/uploads", { method: "POST", credentials: "same-origin", body: form })
      const data = await response.json() as { files?: Array<{ url?: string }>; message?: string; error?: string }
      const url = data.files?.[0]?.url
      if (!response.ok || typeof url !== "string") throw new Error(data.message || data.error || "图片上传失败。")
      update(index, { [field]: url })
      setMessage("图片上传成功，保存灵感内容后生效。")
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "图片上传失败。")
    } finally {
      setUploading("")
    }
  }
  const uploadInspirationAsset = async (index: number, field: "printImage" | "galleryImages", file: File | undefined, galleryIndex?: number) => {
    if (!file) return
    if (!file.type.startsWith("image/")) { setError("请选择图片文件。"); return }
    if (file.size > 10 * 1024 * 1024) { setError("图片不能超过 10 MB。"); return }
    const key = `${index}-${field}-${galleryIndex ?? "print"}`
    setUploading(key)
    setError("")
    setMessage("")
    try {
      const form = new FormData()
      form.append("files", file)
      const response = await fetch("/admin/uploads", { method: "POST", credentials: "same-origin", body: form })
      const data = await response.json() as { files?: Array<{ url?: string }>; message?: string; error?: string }
      const url = data.files?.[0]?.url
      if (!response.ok || typeof url !== "string") throw new Error(data.message || data.error || "图片上传失败。")
      if (field === "printImage") update(index, { printImage: url })
      else update(index, { galleryImages: Array.from({ length: 4 }, (_, slot) => slot === galleryIndex ? url : items[index]?.galleryImages?.[slot] ?? "") })
      setMessage("图片上传成功，保存灵感内容后生效。")
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "图片上传失败。")
    } finally {
      setUploading("")
    }
  }
  const uploadLocalizedImage = async (index: number, locale: "ja-JP" | "es-MX", field: "image" | "cardImage", file?: File) => {
    if (!file) return
    if (!file.type.startsWith("image/")) { setError("请选择图片文件。"); return }
    if (file.size > 10 * 1024 * 1024) { setError("图片不能超过 10 MB。"); return }
    const key = `${index}-${locale}-${field}`
    setUploading(key)
    setError("")
    setMessage("")
    try {
      const form = new FormData()
      form.append("files", file)
      const response = await fetch("/admin/uploads", { method: "POST", credentials: "same-origin", body: form })
      const data = await response.json()
      const url = data.files?.[0]?.url
      if (!response.ok || typeof url !== "string") throw new Error(data.message || data.error || "图片上传失败。")
      updateTranslation(index, locale, { [field]: url })
      setMessage("图片上传成功，保存灵感内容后生效。")
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "图片上传失败。")
    } finally {
      setUploading("")
    }
  }
  const save = async () => {
    if (!hasLoaded) { setError("灵感列表尚未成功读取，请先重新读取后再保存。"); return }
    setMessage("")
    if (items.some((item) => !item.title.trim())) { setError("每条灵感都需要填写标题；暂时不创建的空白条目请先删除。"); return }
    const ids = items.map((item) => item.id)
    if (ids.some((id) => !/^[a-z0-9-]{2,80}$/.test(id))) { setError("灵感编号需使用 2–80 位英文小写字母、数字或连字符。"); return }
    if (new Set(ids).size !== ids.length) { setError("灵感编号不能重复，请修改重复的编号后再保存。"); return }
    const incomplete = items.find((item) => item.published && (!item.title.trim() || !item.image.trim() || !item.cardImage.trim() || (item.slug.startsWith("story.html?") && !item.summary.trim())))
    if (incomplete) { setError(`“${incomplete.title || "新灵感"}”已设为发布，请补全标题、卡片图片、专题主图和文章介绍。`); return }
    const missingTranslation = items.find((item) => item.published && missingMarketTranslation(item))
    if (missingTranslation) { setError(`“${missingTranslation.title || "新灵感"}”已面向对应国家发布，请补全${missingMarketTranslation(missingTranslation)}标题、介绍、正文和标签。`); return }
    const mismatchedStory = items.find((item) => item.slug.startsWith("story.html?") && item.slug !== `story.html?inspiration=${item.id}`)
    if (mismatchedStory) { setError(`“${mismatchedStory.title || "新灵感"}”的文章地址需要与内部编号保持一致。`); return }
    setSaving(true)
    setError("")
    setMessage("")
    try {
      const response = await fetch("/admin/vibeya/inspirations", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inspirations: items, taxonomy }),
      })
      const data = await response.json().catch(() => ({})) as { inspirations: Inspiration[]; taxonomy: Taxonomy; error?: string; message?: string }
      if (!response.ok) throw new Error(data.error || data.message || `保存灵感内容失败（HTTP ${response.status}）。`)
      setItems(data.inspirations)
      setSavedItems(data.inspirations)
      setTaxonomy(data.taxonomy)
      setSavedTaxonomy(data.taxonomy)
      setMessage("灵感内容已保存，已发布的条目会同步到首页和灵感页。")
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "保存灵感内容失败。")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-y-5 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Heading level="h1">首页与灵感</Heading>
          <Text className="mt-1 text-ui-fg-subtle">管理灵感图片和文章。已发布内容会同步到灵感页；首页随机展示最多 4 张已选卡片。</Text>
        </div>
        <button type="button" disabled={!hasLoaded || loading || saving} onClick={() => { const index = items.length; setItems((current) => [...current, emptyEntry(current)]); setExpandedIndex(index) }} className="rounded-md bg-ui-button-inverted px-4 py-2 text-sm font-medium text-ui-fg-on-color disabled:cursor-not-allowed disabled:opacity-50">+ 添加灵感</button>
      </div>

      {hasLoaded && <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: "全部灵感", value: items.length },
          { label: "已发布", value: items.filter((item) => item.published).length },
          { label: "未发布", value: items.filter((item) => !item.published).length },
          { label: "首页候选", value: items.filter((item) => item.published && item.homeFeatured).length },
        ].map((stat) => <Container key={stat.label} className="p-4"><Text size="small" className="text-ui-fg-subtle">{stat.label}</Text><Text className="mt-1 text-xl font-semibold text-ui-fg-base">{stat.value}</Text></Container>)}
      </div>}

      {message && <Container className="border border-ui-border-positive p-4"><Text className="text-ui-fg-positive">{message}</Text></Container>}
      {error && <Container className="border border-ui-border-error p-4"><Text className="text-ui-fg-error">{error}</Text></Container>}

      {!loading && hasLoaded && <Container className="flex flex-col gap-5 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><Heading level="h2">灵感分类选项</Heading><Text size="small" className="mt-1 text-ui-fg-subtle">在后台维护商品、图案、风格的大类和细分类。前台筛选会读取这里保存的大类；修改分类不需要编辑前台页面。</Text></div>
        </div>
        <div className="grid gap-5 xl:grid-cols-3">
          {([
            ["product", "商品分类"], ["pattern", "图案分类"], ["style", "设计风格"],
          ] as Array<[Facet, string]>).map(([facet, title]) => <section key={facet} className="min-w-0 rounded-lg border border-ui-border-base p-4">
            <details>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2"><span className="font-semibold text-ui-fg-base">{title} <span className="font-normal text-ui-fg-subtle">· {taxonomy[facet].length} 个细分类 / {taxonomy.groups[facet].length} 个大类</span></span><span aria-hidden="true" className="text-ui-fg-subtle">⌄</span></summary>
              <div className="mt-4 flex flex-col gap-3">
                <section className="rounded-md border border-ui-border-base p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2"><Text className="font-medium text-ui-fg-base">前台筛选大类</Text><button type="button" disabled={saving || taxonomy.groups[facet].length >= 20} onClick={() => addTaxonomyGroup(facet)} className="rounded-md border border-ui-border-base px-2.5 py-1.5 text-xs font-medium text-ui-fg-base disabled:opacity-50">+ 添加大类</button></div>
                  <div className="mt-3 flex flex-col gap-3">
                    {taxonomy.groups[facet].map((group, groupIndex) => <div key={`${facet}-group-${groupIndex}`} className="rounded-md bg-ui-bg-subtle p-3">
                      <label className={labelClass}>内部值（英文小写和连字符）<input className={inputClass} value={group.value} onChange={(event) => updateTaxonomyGroup(facet, groupIndex, { value: event.target.value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-") })} /></label>
                      <label className={`${labelClass} mt-2 block`}>英语显示名称<input className={inputClass} value={group.labels["en-US"] ?? ""} onChange={(event) => updateTaxonomyGroup(facet, groupIndex, { labels: { "en-US": event.target.value, "en-CA": event.target.value } })} /></label>
                      <label className={`${labelClass} mt-2 block`}>日语显示名称<input className={inputClass} value={group.labels["ja-JP"] ?? ""} onChange={(event) => updateTaxonomyGroup(facet, groupIndex, { labels: { "ja-JP": event.target.value } })} /></label>
                      <label className={`${labelClass} mt-2 block`}>墨西哥西班牙语显示名称<input className={inputClass} value={group.labels["es-MX"] ?? ""} onChange={(event) => updateTaxonomyGroup(facet, groupIndex, { labels: { "es-MX": event.target.value } })} /></label>
                      <button type="button" disabled={saving} onClick={() => deleteTaxonomyGroup(facet, groupIndex)} className="mt-2 rounded-md border border-ui-border-base px-2 py-1 text-xs text-ui-fg-error disabled:opacity-50">删除大类</button>
                    </div>)}
                  </div>
                </section>
                <div className="flex justify-end"><button type="button" disabled={saving} onClick={() => addTaxonomyOption(facet)} className="rounded-md border border-ui-border-base px-2.5 py-1.5 text-xs font-medium text-ui-fg-base disabled:opacity-50">+ 添加分类</button></div>
                {taxonomy[facet].map((option, index) => <div key={`${facet}-${index}`} className="rounded-md bg-ui-bg-subtle p-3">
                  <label className={labelClass}>内部值（英文小写和连字符）<input className={inputClass} value={option.value} onChange={(event) => updateTaxonomyOption(facet, index, { value: event.target.value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-") })} /></label>
                  <label className={`${labelClass} mt-2 block`}>英语显示名称<input className={inputClass} value={option.labels["en-US"] ?? ""} onChange={(event) => updateTaxonomyOption(facet, index, { labels: { "en-US": event.target.value, "en-CA": event.target.value } })} /></label>
                  <label className={`${labelClass} mt-2 block`}>所属前台大类<select className={inputClass} value={option.group} onChange={(event) => updateTaxonomyOption(facet, index, { group: event.target.value })}><option value="">选择大类</option>{taxonomy.groups[facet].map((group) => <option key={group.value} value={group.value}>{group.labels["en-US"] || group.value}</option>)}</select></label>
                  <label className={`${labelClass} mt-2 block`}>日语显示名称（可选）<input className={inputClass} value={option.labels["ja-JP"] ?? ""} onChange={(event) => updateTaxonomyOption(facet, index, { labels: { "ja-JP": event.target.value } })} /></label>
                  <label className={`${labelClass} mt-2 block`}>墨西哥西班牙语显示名称（可选）<input className={inputClass} value={option.labels["es-MX"] ?? ""} onChange={(event) => updateTaxonomyOption(facet, index, { labels: { "es-MX": event.target.value } })} /></label>
                  <button type="button" disabled={saving} onClick={() => setTaxonomy((current) => ({ ...current, [facet]: current[facet].filter((_, optionIndex) => optionIndex !== index) }))} className="mt-2 rounded-md border border-ui-border-base px-2 py-1 text-xs text-ui-fg-error disabled:opacity-50">删除分类</button>
                </div>)}
              </div>
            </details>
          </section>)}
        </div>
      </Container>}

      {!loading && hasLoaded && <Container className="flex flex-wrap items-end gap-3 p-4">
        <label className="min-w-[240px] flex-1 text-sm font-medium text-ui-fg-base">搜索<input className={inputClass} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="输入标题、商品或标签" /></label>
        <label className="min-w-[180px] text-sm font-medium text-ui-fg-base">内容状态<select className={inputClass} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}><option value="all">全部</option><option value="published">已发布</option><option value="draft">未发布</option><option value="home">首页候选</option></select></label>
        <Text size="small" className="pb-2 text-ui-fg-subtle">显示 {visibleItems.length} / {items.length}</Text>
      </Container>}

      {loading ? <Container className="p-5"><Text>正在读取灵感内容…</Text></Container> : !hasLoaded ? <Container className="flex flex-wrap items-center justify-between gap-3 p-5"><Text>内容暂时无法读取，因此已暂停编辑和保存，避免覆盖已有灵感。</Text><button type="button" onClick={() => void load()} className="rounded-md border border-ui-border-base px-3 py-2 text-sm font-medium text-ui-fg-base">重新读取</button></Container> : visibleItems.map(({ item, index }) => (
        <Container key={`${item.id}-${index}`} className="overflow-hidden p-0">
          <div className="flex flex-wrap items-center gap-3 p-4">
            <button type="button" aria-expanded={expandedIndex === index} onClick={() => setExpandedIndex(expandedIndex === index ? null : index)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
              {item.cardImage || item.image ? <img className="h-14 w-14 shrink-0 rounded-md border border-ui-border-base object-cover" src={item.cardImage || item.image} alt="" /> : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-md border border-dashed border-ui-border-base text-xs text-ui-fg-subtle">无图片</span>}
              <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><span className="truncate font-semibold text-ui-fg-base">{item.title || "新灵感（待填写标题）"}</span><Badge color={item.published ? "green" : "grey"}>{item.published ? "已发布" : "草稿"}</Badge>{item.published && item.homeFeatured && <Badge color="blue">首页候选</Badge>}</span><span className="mt-1 block truncate text-xs text-ui-fg-subtle">{item.product || "未设置商品"}{item.pattern ? ` · ${item.pattern}` : ""}{item.style ? ` · ${item.style}` : ""}</span></span>
              <span aria-hidden="true" className="px-2 text-ui-fg-subtle">{expandedIndex === index ? "−" : "+"}</span>
            </button>
            <button type="button" disabled={saving} onClick={() => { setItems((current) => current.filter((_, itemIndex) => itemIndex !== index)); setExpandedIndex((current) => current === index ? null : current !== null && current > index ? current - 1 : current) }} className="rounded-md border border-ui-border-base px-3 py-2 text-sm text-ui-fg-error disabled:opacity-50">删除</button>
          </div>

          {expandedIndex === index && <div className="flex flex-col gap-6 border-t border-ui-border-base p-5">
            <section className="flex flex-col gap-3">
              <div><Heading level="h3">基本信息</Heading><Text size="small" className="mt-1 text-ui-fg-subtle">标题会显示在首页卡片和文章页。</Text></div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className={labelClass}>标题<input className={inputClass} value={item.title} onChange={(event) => update(index, { title: event.target.value })} placeholder="例如：Cozy Funny Blanket" /></label>
                <label className={labelClass}>内部编号<input className={inputClass} value={item.id} onChange={(event) => { const id = event.target.value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-"); update(index, { id, ...(item.slug.startsWith("story.html?inspiration=") ? { slug: `story.html?inspiration=${id}` } : {}) }) }} placeholder="英文小写和连字符" /></label>
                <label className={`${labelClass} md:col-span-2`}>文章地址<input className={inputClass} value={item.slug} onChange={(event) => update(index, { slug: event.target.value.trim().toLowerCase() })} /><Text size="small" className="mt-1 text-ui-fg-subtle">新文章使用统一模板；已有文章继续使用原页面。</Text></label>
                <label className={`${labelClass} md:col-span-2`}>关联的具体商品<input className={inputClass} value={item.productHandle ?? ""} onChange={(event) => update(index, { productHandle: event.target.value.trim() })} placeholder="例如 vibeya-custom-clear-pvc-backpack" /><Text size="small" className="mt-1 text-ui-fg-subtle">填写商品目录中的 handle。详情页会按当前站点自动读取对应价格，并让定制按钮打开这件商品。</Text></label>
              </div>
            </section>

            <section className="flex flex-col gap-3 border-t border-ui-border-base pt-5">
              <div><Heading level="h3">图片</Heading><Text size="small" className="mt-1 text-ui-fg-subtle">图片直接上传到管理后台媒体库并关联到文章。卡片图建议使用 4:5 竖图（例如 1080 × 1350）；前台使用完整图片适配卡片，避免裁掉标题或产品。专题主图用于文章页。</Text></div>
              <div className="grid gap-5 md:grid-cols-2">
                <div><label className={labelClass}>卡片图片<input className={inputClass} value={item.cardImage} onChange={(event) => update(index, { cardImage: event.target.value })} placeholder="上传图片或粘贴图片地址" /></label><input className="mt-2 block w-full text-sm text-ui-fg-subtle" type="file" accept="image/*" aria-label="上传灵感卡片图片" disabled={saving || uploading === `${index}-cardImage`} onChange={(event) => { void uploadImage(index, "cardImage", event.target.files?.[0]); event.currentTarget.value = "" }} />{uploading === `${index}-cardImage` && <Text size="small">正在上传…</Text>}<InspirationImagePreview src={item.cardImage} alt={`${item.title || "灵感"}卡片预览`} card />{item.image && item.cardImage !== item.image && <button type="button" disabled={saving} onClick={() => update(index, { cardImage: item.image })} className="mt-2 rounded-md border border-ui-border-base px-2.5 py-1.5 text-xs text-ui-fg-base disabled:opacity-50">使用专题主图</button>}</div>
                <div><label className={labelClass}>文章专题主图<input className={inputClass} value={item.image} onChange={(event) => update(index, { image: event.target.value })} placeholder="上传图片或粘贴图片地址" /></label><input className="mt-2 block w-full text-sm text-ui-fg-subtle" type="file" accept="image/*" aria-label="上传专题主图" disabled={saving || uploading === `${index}-image`} onChange={(event) => { void uploadImage(index, "image", event.target.files?.[0]); event.currentTarget.value = "" }} />{uploading === `${index}-image` && <Text size="small">正在上传…</Text>}<InspirationImagePreview src={item.image} alt={`${item.title || "灵感"}专题主图预览`} /></div>
              </div>
              <div className="grid gap-5 border-t border-ui-border-base pt-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>独立印花图<input className={inputClass} value={item.printImage ?? ""} onChange={(event) => update(index, { printImage: event.target.value })} placeholder="上传纯印花图，或粘贴图片地址" /></label>
                  <Text size="small" className="mt-1 text-ui-fg-subtle">详情页侧栏展示印花本身，不放产品效果图或宣传文字。</Text>
                  <input className="mt-2 block w-full text-sm text-ui-fg-subtle" type="file" accept="image/*" aria-label="上传独立印花图" disabled={saving || uploading === `${index}-printImage-print`} onChange={(event) => { void uploadInspirationAsset(index, "printImage", event.target.files?.[0]); event.currentTarget.value = "" }} />
                  {item.printImage && <img className="mt-3 max-h-48 max-w-full rounded-lg border border-ui-border-base object-contain" src={item.printImage} alt={`${item.title || "灵感"}独立印花预览`} />}
                </div>
                <div>
                  <Text className={labelClass}>详情页轮播图（4 张）</Text>
                  <Text size="small" className="mt-1 text-ui-fg-subtle">按轮播顺序上传产品场景图；无文字的场景图可以供各站点共用。</Text>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {[0, 1, 2, 3].map((slot) => {
                      const key = `${index}-galleryImages-${slot}`
                      const image = item.galleryImages?.[slot] ?? ""
                      return <div key={slot} className="rounded-md border border-ui-border-base p-2">
                        <Text size="small">第 {slot + 1} 张</Text>
                        <input className={inputClass} aria-label={`第 ${slot + 1} 张轮播图地址`} value={image} onChange={(event) => update(index, { galleryImages: Array.from({ length: 4 }, (_, imageIndex) => imageIndex === slot ? event.target.value : item.galleryImages?.[imageIndex] ?? "") })} placeholder="图片地址" />
                        <input className="mt-2 block w-full text-xs text-ui-fg-subtle" type="file" accept="image/*" aria-label={`上传第 ${slot + 1} 张轮播图`} disabled={saving || uploading === key} onChange={(event) => { void uploadInspirationAsset(index, "galleryImages", event.target.files?.[0], slot); event.currentTarget.value = "" }} />
                        {image && <img className="mt-2 aspect-[4/3] w-full rounded border border-ui-border-base object-contain" src={image} alt={`${item.title || "灵感"}轮播图 ${slot + 1} 预览`} />}
                      </div>
                    })}
                  </div>
                </div>
              </div>
            </section>

            <section className="flex flex-col gap-3 border-t border-ui-border-base pt-5">
              <div><Heading level="h3">文章内容</Heading><Text size="small" className="mt-1 text-ui-fg-subtle">使用内容模块填写文章；保存后前台自动套用统一排版，无需编辑前端代码。可调整模块顺序，并添加章节、重点信息、步骤、可复制提示词和 FAQ。</Text></div>
              <label className={labelClass}>简短介绍<textarea className={inputClass} rows={3} value={item.summary} onChange={(event) => update(index, { summary: event.target.value })} placeholder="用一两句话介绍这个设计" /></label>
              <InspirationArticleEditor value={item.articleBody} onChange={(articleBody) => update(index, { articleBody })} disabled={saving} />
              <InspirationSeoPreview title={item.title} summary={item.summary} articleBody={item.articleBody} tags={item.tags} />
            </section>

            <section className="flex flex-col gap-4 border-t border-ui-border-base pt-5">
              <div><Heading level="h3">日本与墨西哥文案</Heading><Text size="small" className="mt-1 text-ui-fg-subtle">只有发布到 JP 或 MX 时才要求对应语言完整；未翻译的灵感不会显示在当地站点。</Text></div>
              {([ ["ja-JP", "日本語（日本）", "jp"], ["es-MX", "Español（México）", "mx"] ] as const).map(([locale, label, country]) => {
                const copy = item.translations?.[locale] ?? { title: "", summary: "", articleBody: "", tags: [], image: "", cardImage: "" }
                const assigned = item.countryCodes?.includes(country) || item.countryCodes?.includes("*")
                return <fieldset key={locale} className="flex flex-col gap-3 rounded-lg border border-ui-border-base p-4">
                  <legend className="px-1 text-sm font-semibold text-ui-fg-base">{label}{assigned && item.published ? <span className="ml-2 text-ui-fg-warning">{translationComplete(copy) ? "已完成" : "发布前必填"}</span> : null}</legend>
                  <label className={labelClass}>标题<input className={inputClass} value={copy.title} onChange={(event) => updateTranslation(index, locale, { title: event.target.value })} /></label>
                  <label className={labelClass}>简短介绍<textarea className={inputClass} rows={2} value={copy.summary} onChange={(event) => updateTranslation(index, locale, { summary: event.target.value })} /></label>
                  <div className="flex flex-col gap-2"><Text size="small" className="font-medium text-ui-fg-base">分语言文章模块</Text><InspirationArticleEditor value={copy.articleBody} onChange={(articleBody) => updateTranslation(index, locale, { articleBody })} disabled={saving} locale={locale} /></div>
                  <InspirationSeoPreview title={copy.title} summary={copy.summary} articleBody={copy.articleBody} tags={copy.tags} />
                  <label className={labelClass}>标签（逗号分隔）<input className={inputClass} value={copy.tags.join(", ")} onChange={(event) => updateTranslation(index, locale, { tags: event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean) })} /></label>
                  <div className="grid gap-4 md:grid-cols-2">
                    {([ ["cardImage", "当地卡片图片"], ["image", "当地文章主图"] ] as const).map(([field, fieldLabel]) => <div key={field}>
                      <label className={labelClass}>{fieldLabel}<input className={inputClass} value={copy[field]} onChange={(event) => updateTranslation(index, locale, { [field]: event.target.value })} placeholder="上传当地语言图片或粘贴图片地址" /></label>
                      <input className="mt-2 block w-full text-sm text-ui-fg-subtle" type="file" accept="image/*" aria-label={`上传${label}${fieldLabel}`} disabled={saving || uploading === `${index}-${locale}-${field}`} onChange={(event) => { void uploadLocalizedImage(index, locale, field, event.target.files?.[0]); event.currentTarget.value = "" }} />
                      {uploading === `${index}-${locale}-${field}` && <Text size="small">正在上传…</Text>}
                      <InspirationImagePreview src={copy[field]} alt={`${label}${fieldLabel}预览`} card={field === "cardImage"} />
                    </div>)}
                  </div>
                </fieldset>
              })}
            </section>

            <section className="flex flex-col gap-3 border-t border-ui-border-base pt-5">
              <div><Heading level="h3">分类与展示</Heading><Text size="small" className="mt-1 text-ui-fg-subtle">分类用于灵感筛选；首页只会从已发布且选为首页候选的内容中随机展示。</Text></div>
              <div className="grid gap-4 md:grid-cols-3">
                {([ ["product", "关联商品"], ["pattern", "图案分类"], ["style", "设计风格"] ] as Array<[Facet, string]>).map(([facet, label]) => <label key={facet} className={labelClass}>{label}<select className={inputClass} value={item[facet]} onChange={(event) => update(index, { [facet]: event.target.value })}><option value="">未设置</option>{taxonomy[facet].map((option) => <option key={option.value} value={option.value}>{option.labels["en-US"] || option.value}</option>)}</select></label>)}
              </div>
              <label className={labelClass}>标签（英文逗号分隔）<input className={inputClass} value={item.tags.join(", ")} onChange={(event) => update(index, { tags: event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean) })} placeholder="funny, cozy, gift" /></label>
              <label className={labelClass}>可配送国家（ISO 两位代码，逗号分隔；* 表示所有国家）<input className={inputClass} value={(item.countryCodes?.length ? item.countryCodes : ["us"]).join(", ")} onChange={(event) => update(index, { countryCodes: event.target.value.split(",").map((code) => code.trim().toLowerCase()).filter(Boolean) })} placeholder="us, jp" /></label>
              <div className="flex flex-col gap-3 rounded-lg bg-ui-bg-subtle p-4">
                <label className="flex items-center gap-2 text-sm text-ui-fg-base"><input type="checkbox" checked={item.published} onChange={(event) => update(index, { published: event.target.checked })} />发布到灵感页</label>
                <label className="flex items-center gap-2 text-sm text-ui-fg-base"><input type="checkbox" checked={item.homeFeatured} onChange={(event) => update(index, { homeFeatured: event.target.checked })} />允许首页随机展示</label>
                <label className="flex items-center gap-2 text-sm text-ui-fg-base"><input type="checkbox" checked={item.useManagedImage} onChange={(event) => update(index, { useManagedImage: event.target.checked })} />将上传的专题主图用于原有文章主视觉</label>
              </div>
            </section>
          </div>}
        </Container>
      ))}

      {!loading && hasLoaded && visibleItems.length === 0 && <Container className="p-8 text-center"><Text className="text-ui-fg-subtle">没有找到符合条件的灵感。</Text></Container>}

      {!loading && hasLoaded && <div className="sticky bottom-0 z-20 border-t border-ui-border-base bg-ui-bg-base/95 px-5 py-3 shadow-lg backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <Text size="small" className={isDirty ? "text-ui-fg-warning" : "text-ui-fg-subtle"}>{isDirty ? "有尚未保存的修改" : message || "所有更改已保存"}</Text>
          <button type="button" disabled={saving || Boolean(uploading) || !isDirty} onClick={() => void save()} className="rounded-md bg-ui-button-inverted px-4 py-2 text-sm font-medium text-ui-fg-on-color disabled:opacity-50">{saving ? "保存中…" : "保存更改"}</button>
        </div>
      </div>}
    </div>
  )
}

export const config = defineRouteConfig({ label: "首页与灵感", rank: 1 })

export default StoreContentPage
