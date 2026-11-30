import { Container, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"

export type InspirationArticleBlock = {
  type: "paragraph" | "heading2" | "heading3" | "highlight" | "prompt" | "ordered-list" | "bullet-list" | "faq"
  text?: string
  question?: string
  answer?: string
}

const splitLines = (value: string) => value.split("\n").map((line) => line.trim()).filter(Boolean)

export function parseInspirationArticle(value: string): InspirationArticleBlock[] {
  const chunks = value.trim().split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean)
  const blocks: InspirationArticleBlock[] = []
  let inFaq = false

  for (let index = 0; index < chunks.length; index += 1) {
    const block = chunks[index]
    const heading = block.match(/^(#{2,3})\s+([\s\S]+)$/)
    const prompt = block.match(/^\[prompt\]\s*([\s\S]*?)\s*\[\/prompt\]$/)
    const highlight = block.match(/^\[highlight\]\s*([\s\S]*?)\s*\[\/highlight\]$/)
    const lines = splitLines(block)

    if (heading) {
      const level = heading[1].length
      const headingText = heading[2].trim()
      inFaq = level === 2 && /^(faq|frequently asked questions|preguntas frecuentes|よくある質問|常见问题)/i.test(headingText)
      if (level === 3 && inFaq && chunks[index + 1] && !chunks[index + 1].startsWith("#")) {
        blocks.push({ type: "faq", question: headingText, answer: chunks[index + 1].trim() })
        index += 1
      } else {
        blocks.push({ type: level === 2 ? "heading2" : "heading3", text: headingText })
      }
      continue
    }
    if (prompt) { blocks.push({ type: "prompt", text: prompt[1].trim() }); continue }
    if (highlight) { blocks.push({ type: "highlight", text: highlight[1].trim() }); continue }
    if (lines.every((line) => /^\d+\.\s+/.test(line))) {
      blocks.push({ type: "ordered-list", text: lines.map((line) => line.replace(/^\d+\.\s+/, "")).join("\n") })
      continue
    }
    if (lines.every((line) => /^[-*]\s+/.test(line))) {
      blocks.push({ type: "bullet-list", text: lines.map((line) => line.replace(/^[-*]\s+/, "")).join("\n") })
      continue
    }
    blocks.push({ type: "paragraph", text: block.replace(/\n/g, " ") })
  }

  return blocks
}

export function serializeInspirationArticle(blocks: InspirationArticleBlock[]) {
  return blocks.map((block) => {
    const text = block.text?.trim() ?? ""
    if (block.type === "heading2") return `## ${text}`
    if (block.type === "heading3") return `### ${text}`
    if (block.type === "highlight") return `[highlight]${text}[/highlight]`
    if (block.type === "prompt") return `[prompt]${text}[/prompt]`
    if (block.type === "ordered-list") return splitLines(text).map((line, index) => `${index + 1}. ${line}`).join("\n")
    if (block.type === "bullet-list") return splitLines(text).map((line) => `- ${line}`).join("\n")
    if (block.type === "faq") return `### ${block.question?.trim() ?? ""}\n\n${block.answer?.trim() ?? ""}`
    return text
  }).filter(Boolean).join("\n\n")
}

const blockNames: Record<InspirationArticleBlock["type"], string> = {
  paragraph: "正文段落",
  heading2: "章节标题",
  heading3: "小标题",
  highlight: "重点信息条",
  prompt: "可复制设计提示词",
  "ordered-list": "步骤列表",
  "bullet-list": "项目列表",
  faq: "常见问题",
}

const addOptions: Array<{ type: InspirationArticleBlock["type"]; label: string }> = [
  { type: "paragraph", label: "+ 正文段落" },
  { type: "heading2", label: "+ 章节标题" },
  { type: "highlight", label: "+ 重点信息" },
  { type: "ordered-list", label: "+ 步骤列表" },
  { type: "prompt", label: "+ 设计提示词" },
  { type: "faq", label: "+ 常见问题" },
]

type InspirationLocale = "en-US" | "ja-JP" | "es-MX"

const faqHeadings: Record<InspirationLocale, string> = {
  "en-US": "Frequently Asked Questions",
  "ja-JP": "よくある質問",
  "es-MX": "Preguntas frecuentes",
}

export function InspirationArticleEditor({ value, onChange, disabled = false, locale = "en-US" }: { value: string; onChange: (value: string) => void; disabled?: boolean; locale?: InspirationLocale }) {
  const blocks = parseInspirationArticle(value)
  const updateBlock = (index: number, patch: Partial<InspirationArticleBlock>) => {
    const next = blocks.map((block, blockIndex) => blockIndex === index ? { ...block, ...patch } : block)
    onChange(serializeInspirationArticle(next))
  }
  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= blocks.length) return
    const next = [...blocks]
    const moving = next[index]
    next[index] = next[target]
    next[target] = moving
    onChange(serializeInspirationArticle(next))
  }
  const addBlock = (type: InspirationArticleBlock["type"]) => {
    const next: InspirationArticleBlock = type === "faq" ? { type, question: "", answer: "" } : { type, text: "" }
    if (type !== "faq") {
      onChange(serializeInspirationArticle([...blocks, next]))
      return
    }

    const faqHeadingIndex = blocks.findIndex((block) => (block.type === "heading2" || block.type === "heading3") && /^(faq|frequently asked questions|preguntas frecuentes|よくある質問|常见问题)/i.test(block.text ?? ""))
    const nextBlocks = [...blocks]
    if (faqHeadingIndex === -1) nextBlocks.push({ type: "heading2", text: faqHeadings[locale] })
    nextBlocks.push(next)
    onChange(serializeInspirationArticle(nextBlocks))
  }
  const inputClass = "mt-1 w-full rounded-md border border-ui-border-base bg-ui-bg-field px-3 py-2 text-sm text-ui-fg-base outline-none focus:border-ui-border-interactive disabled:opacity-60"

  return <div className="flex flex-col gap-3">
    {blocks.map((block, index) => <Container key={`${index}-${block.type}`} className="flex flex-col gap-3 border border-ui-border-base p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Text size="small" className="font-semibold text-ui-fg-base">{index + 1}. {blockNames[block.type]}</Text>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="上移模块" disabled={disabled || index === 0} onClick={() => moveBlock(index, -1)} className="rounded-md border border-ui-border-base px-2 py-1 text-xs disabled:opacity-40">上移</button>
          <button type="button" aria-label="下移模块" disabled={disabled || index === blocks.length - 1} onClick={() => moveBlock(index, 1)} className="rounded-md border border-ui-border-base px-2 py-1 text-xs disabled:opacity-40">下移</button>
          <button type="button" disabled={disabled} onClick={() => onChange(serializeInspirationArticle(blocks.filter((_, blockIndex) => blockIndex !== index)))} className="rounded-md border border-ui-border-base px-2 py-1 text-xs text-ui-fg-error disabled:opacity-40">删除</button>
        </div>
      </div>
      {block.type === "faq" ? <>
        <label className="text-sm font-medium text-ui-fg-base">问题<input className={inputClass} value={block.question ?? ""} onChange={(event) => updateBlock(index, { question: event.target.value })} disabled={disabled} /></label>
        <label className="text-sm font-medium text-ui-fg-base">答案<textarea className={inputClass} rows={3} value={block.answer ?? ""} onChange={(event) => updateBlock(index, { answer: event.target.value })} disabled={disabled} /></label>
      </> : <label className="text-sm font-medium text-ui-fg-base">{block.type === "heading2" || block.type === "heading3" ? "标题" : block.type === "prompt" ? "提示词内容" : block.type === "ordered-list" || block.type === "bullet-list" ? "每行一项" : block.type === "highlight" ? "重点内容" : "正文"}
        {block.type === "heading2" || block.type === "heading3" ? <input className={inputClass} value={block.text ?? ""} onChange={(event) => updateBlock(index, { text: event.target.value })} disabled={disabled} /> : <textarea className={inputClass} rows={block.type === "prompt" ? 5 : block.type === "ordered-list" || block.type === "bullet-list" ? 4 : 3} value={block.text ?? ""} onChange={(event) => updateBlock(index, { text: event.target.value })} disabled={disabled} />}
      </label>}
    </Container>)}
    <div className="flex flex-wrap gap-2">
        {addOptions.map((option) => <button key={option.type} type="button" disabled={disabled} onClick={() => addBlock(option.type)} className="rounded-md border border-ui-border-base px-3 py-2 text-xs font-medium text-ui-fg-base disabled:opacity-40">{option.label}</button>)}
    </div>
  </div>
}

export function InspirationSeoPreview({ title, summary, articleBody, tags }: { title: string; summary: string; articleBody: string; tags: string[] }) {
  const blocks = parseInspirationArticle(articleBody)
  const headings = blocks.filter((block) => block.type === "heading2" || block.type === "heading3").length
  const hasPrompt = blocks.some((block) => block.type === "prompt")
  const hasFaq = blocks.some((block) => block.type === "faq") || /常见问题|よくある質問|preguntas frecuentes|frequently asked questions/i.test(articleBody)
  const checks = [
    { label: "标题已填写", ok: Boolean(title.trim()) },
    { label: "摘要已填写", ok: Boolean(summary.trim()) },
    { label: "关键词标签不少于 3 个", ok: tags.filter(Boolean).length >= 3 },
    { label: "文章有分级章节", ok: headings >= 2 },
    { label: "包含可复制设计提示词", ok: hasPrompt },
    { label: "包含常见问题", ok: hasFaq },
  ]

  return <Container className="flex flex-col gap-3 border border-ui-border-base bg-ui-bg-subtle p-4">
    <div><Text className="font-semibold text-ui-fg-base">搜索结果预览</Text><Text size="small" className="mt-1 text-ui-fg-subtle">页面标题与摘要会自动写入对应语言的 SEO 元数据；正文模块由前台统一模板显示。</Text></div>
    <div className="rounded-md border border-ui-border-base bg-ui-bg-base p-3">
      <Text size="small" className="text-ui-fg-interactive">{title.trim() || "灵感标题将显示在这里"} | VIBEYA Design Story</Text>
      <Text size="small" className="mt-1 text-ui-fg-subtle">{summary.trim() || "填写简短摘要，作为搜索结果描述和灵感卡片介绍。"}</Text>
      <Text size="small" className="mt-1 text-ui-fg-subtle">摘要 {summary.trim().length} 个字符</Text>
    </div>
    <div className="flex flex-wrap gap-x-4 gap-y-2">
      {checks.map((check) => <Text key={check.label} size="small" className={check.ok ? "text-ui-fg-positive" : "text-ui-fg-warning"}>{check.ok ? "✓" : "•"} {check.label}</Text>)}
    </div>
    <Text size="small" className="text-ui-fg-subtle">这些是内容完整度提示，不代表搜索量、排名或收录承诺。</Text>
  </Container>
}

export function InspirationImagePreview({ src, alt, card = false }: { src: string; alt: string; card?: boolean }) {
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null)
  useEffect(() => { setDimensions(null) }, [src])
  const ratio = dimensions ? dimensions.width / dimensions.height : 0
  const portraitMatch = !card || Math.abs(ratio - 0.8) <= 0.04

  if (!src) return null
  return <div className="mt-3 flex flex-col gap-1">
    <img className="max-h-48 max-w-full rounded-lg border border-ui-border-base object-contain" src={src} alt={alt} onLoad={(event) => setDimensions({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })} />
    {dimensions && <Text size="small" className={portraitMatch ? "text-ui-fg-subtle" : "text-ui-fg-warning"}>
      图片尺寸 {dimensions.width} × {dimensions.height}{card ? ` · ${portraitMatch ? "卡片比例合适" : "建议裁切或更换为 4:5 竖图"}` : ""}
    </Text>}
  </div>
}
