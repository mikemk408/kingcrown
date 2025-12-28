"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Activity, TrendingDown } from "lucide-react"

interface Cost {
  service: string
  amount: number
  percentage: number
}

interface CostBreakdownProps {
  costs: Cost[]
}

export function CostBreakdown({ costs }: CostBreakdownProps) {
  const totalCosts = costs.reduce((sum, cost) => sum + cost.amount, 0)

  return (
    <Card className="bg-zinc-900 border-zinc-800">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Activity className="w-5 h-5 text-red-500" />
          API Cost Breakdown
        </CardTitle>
        <CardDescription>Service usage this month</CardDescription>
      </CardHeader>
      <CardContent>
        {costs.length === 0 ? (
          <div className="text-center py-8 text-zinc-500">
            <TrendingDown className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No costs tracked yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {costs.map((cost) => (
              <div key={cost.service} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-300 font-medium">{cost.service}</span>
                  <span className="text-white font-bold">${cost.amount.toFixed(2)}</span>
                </div>
                <div className="h-2 bg-zinc-950 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full"
                    style={{ width: `${cost.percentage}%` }}
                  />
                </div>
                <p className="text-xs text-zinc-500">{cost.percentage.toFixed(1)}% of total costs</p>
              </div>
            ))}

            <div className="pt-4 border-t border-zinc-800 flex items-center justify-between">
              <span className="text-sm font-semibold text-zinc-400">Total Monthly Costs</span>
              <span className="text-xl font-bold text-red-400">${totalCosts.toFixed(2)}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
