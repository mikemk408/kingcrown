"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DollarSign, Save, Loader2 } from "lucide-react"

export function PricingEditor() {
  const [seoPrice, setSeoPrice] = useState("49.00")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handleUpdatePrice = async () => {
    setLoading(true)
    setMessage("")

    try {
      const response = await fetch("/api/admin/update-pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productType: "seo",
          newPrice: parseFloat(seoPrice),
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setMessage("✓ Pricing updated successfully!")
      } else {
        setMessage(`✗ Error: ${data.error}`)
      }
    } catch (error) {
      setMessage("✗ Failed to update pricing")
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(""), 3000)
    }
  }

  return (
    <Card className="bg-zinc-900 border-zinc-800">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-500" />
          Dynamic Pricing Configuration
        </CardTitle>
        <CardDescription>Update SEO upsell pricing across the entire platform</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="seo-price" className="text-sm font-medium text-zinc-300">
            Professional SEO Upsell Price
          </Label>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
              <Input
                id="seo-price"
                type="number"
                step="0.01"
                value={seoPrice}
                onChange={(e) => setSeoPrice(e.target.value)}
                className="pl-7 bg-zinc-950 border-zinc-700 text-white"
                disabled={loading}
              />
            </div>
            <Button onClick={handleUpdatePrice} disabled={loading} className="bg-blue-600 hover:bg-blue-700">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Update
            </Button>
          </div>
        </div>

        {message && (
          <div
            className={`p-3 rounded-lg text-sm ${
              message.startsWith("✓")
                ? "bg-green-500/10 border border-green-500/30 text-green-400"
                : "bg-red-500/10 border border-red-500/30 text-red-400"
            }`}
          >
            {message}
          </div>
        )}

        <div className="pt-4 border-t border-zinc-800">
          <p className="text-xs text-zinc-500 leading-relaxed">
            Changes take effect immediately. All checkout flows will display the new pricing without requiring a
            deployment.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
