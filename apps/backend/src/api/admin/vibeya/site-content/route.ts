import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { updateStoresWorkflow } from "@medusajs/medusa/core-flows"
import {
  isVibeyaSiteContentLocale,
  normalizeVibeyaHomeContentCopy,
  normalizeVibeyaSiteContent,
  VIBEYA_SITE_CONTENT_METADATA_KEY,
} from "../../../../lib/vibeya-site-content"

type Store = { id: string; metadata?: Record<string, unknown> | null }

async function loadStore(req: MedusaRequest) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY) as {
    graph: (input: Record<string, unknown>) => Promise<{ data: Store[] }>
  }
  const { data } = await query.graph({ entity: "store", fields: ["id", "metadata"] })
  return data[0]
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const store = await loadStore(req)
    if (!store) return res.status(404).json({ error: "没有找到店铺配置。" })
    return res.json({ content: normalizeVibeyaSiteContent(store.metadata?.[VIBEYA_SITE_CONTENT_METADATA_KEY]) })
  } catch (error) {
    console.error("Unable to load VIBEYA site content", error)
    return res.status(500).json({ error: "无法读取首页内容，请稍后重试。" })
  }
}

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const body = req.body as { locale?: unknown; content?: unknown } | undefined
  if (!isVibeyaSiteContentLocale(body?.locale)) {
    return res.status(400).json({ error: "请选择有效的站点语言。" })
  }

  try {
    const store = await loadStore(req)
    if (!store) return res.status(404).json({ error: "没有找到店铺配置。" })
    const content = normalizeVibeyaSiteContent(store.metadata?.[VIBEYA_SITE_CONTENT_METADATA_KEY])
    const copy = normalizeVibeyaHomeContentCopy(body.content)
    if (Object.keys(copy).length) content[body.locale] = copy
    else delete content[body.locale]

    await updateStoresWorkflow(req.scope).run({
      input: {
        selector: { id: store.id },
        update: { metadata: { ...(store.metadata ?? {}), [VIBEYA_SITE_CONTENT_METADATA_KEY]: content } },
      },
    })
    return res.json({ locale: body.locale, content })
  } catch (error) {
    console.error("Unable to save VIBEYA site content", error)
    const message = error instanceof Error ? error.message : "后台保存流程未完成。"
    return res.status(500).json({ error: `保存首页内容失败：${message}` })
  }
}
