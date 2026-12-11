import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Button, Container, Heading, Text } from "@medusajs/ui"
import { useCallback, useEffect, useState } from "react"

type Price = { amount: number; currency_code: string }
type PriceData = {
  product: { id: string; handle: string; title: string; status: string }
  variant: { id: string; title: string }
  prices: Price[]
  target_prices: Price[]
}

const PencilPouchPricesPage = () => {
  const [data, setData] = useState<PriceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const response = await fetch("/admin/vibeya/pencil-pouch-prices", { credentials: "same-origin", cache: "no-store" })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Unable to read pencil pouch prices.")
      setData(result)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to read pencil pouch prices.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  const save = async () => {
    setSaving(true)
    setError("")
    setMessage("")
    try {
      const response = await fetch("/admin/vibeya/pencil-pouch-prices", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: true }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Unable to update pencil pouch prices.")
      setData((current) => current ? { ...current, prices: result.prices } : current)
      setMessage("Prices saved and re-read from the product variant.")
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update pencil pouch prices.")
    } finally {
      setSaving(false)
    }
  }

  const currentAmount = (currency: string) => data?.prices.find((price) => price.currency_code.toLowerCase() === currency)?.amount

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h1">Pencil pouch market prices</Heading>
          <Text className="text-ui-fg-subtle" size="small">A product-specific repair for the published double-sided pencil pouch.</Text>
        </div>
        <Button variant="secondary" onClick={() => void load()} isLoading={loading}>Refresh</Button>
      </div>
      <div className="space-y-4 px-6 py-5">
        {error && <Text className="text-ui-fg-error">{error}</Text>}
        {message && <Text className="text-ui-fg-interactive">{message}</Text>}
        {data && <>
          <Text>{data.product.title} · {data.product.status} · {data.variant.title}</Text>
          <div className="overflow-hidden rounded-lg border border-ui-border-base">
            <table className="w-full text-left text-sm">
              <thead><tr className="bg-ui-bg-subtle">
                <th className="px-4 py-3 font-medium">Market currency</th>
                <th className="px-4 py-3 font-medium">Live price</th>
                <th className="px-4 py-3 font-medium">Target price</th>
              </tr></thead>
              <tbody>{data.target_prices.map((price) => <tr className="border-t border-ui-border-base" key={price.currency_code}>
                <td className="px-4 py-3 uppercase">{price.currency_code}</td>
                <td className="px-4 py-3">{currentAmount(price.currency_code) ?? "Missing"}</td>
                <td className="px-4 py-3">{price.currency_code === "jpy" ? `¥${price.amount.toLocaleString("en-US")}` : `${price.amount.toFixed(2)} ${price.currency_code.toUpperCase()}`}</td>
              </tr>)}</tbody>
            </table>
          </div>
          <Button onClick={() => void save()} isLoading={saving} disabled={loading || saving}>Save target prices</Button>
        </>}
      </div>
    </Container>
  )
}

export const config = defineRouteConfig({ label: "Pencil Pouch Prices" })
export default PencilPouchPricesPage
