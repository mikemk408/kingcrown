"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Receipt, ExternalLink } from "lucide-react"

interface Transaction {
  id: string
  amount: number
  status: string
  created: number
  customer_email?: string
  description?: string
}

interface RecentTransactionsProps {
  transactions: Transaction[]
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatAmount = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`
  }

  return (
    <Card className="bg-zinc-900 border-zinc-800">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Receipt className="w-5 h-5 text-blue-500" />
          Recent Transactions
        </CardTitle>
        <CardDescription>Latest Stripe payments processed</CardDescription>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="text-center py-10 text-zinc-500">
            <Receipt className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No transactions yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 bg-zinc-950 rounded-lg border border-zinc-800 hover:border-zinc-700 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-white text-sm">
                      {transaction.description || "Payment Received"}
                    </p>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        transaction.status === "succeeded"
                          ? "bg-green-500/10 text-green-400"
                          : "bg-yellow-500/10 text-yellow-400"
                      }`}
                    >
                      {transaction.status}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">{transaction.customer_email || "Customer"}</p>
                  <p className="text-xs text-zinc-600 mt-1">{formatDate(transaction.created)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-lg font-bold text-green-400">{formatAmount(transaction.amount)}</p>
                  <a
                    href={`https://dashboard.stripe.com/payments/${transaction.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
