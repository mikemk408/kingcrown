import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DollarSign, TrendingUp, Users, Video, AlertCircle } from "lucide-react"
import { PricingEditor } from "@/components/admin/pricing-editor"
import { RecentTransactions } from "@/components/admin/recent-transactions"
import { CostBreakdown } from "@/components/admin/cost-breakdown"

export default async function AdminDashboard() {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Check admin status
  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()

  if (!profile?.is_admin) {
    redirect("/dashboard")
  }

  // Fetch analytics data
  const analyticsResponse = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL?.replace('//', '//') || 'http://localhost:3000'}/api/admin/analytics`, {
    headers: {
      Cookie: (await import("next/headers")).cookies().toString(),
    },
    cache: "no-store",
  })

  const analytics = analyticsResponse.ok ? await analyticsResponse.json() : null

  const availableBalance = analytics?.balance?.available ? (analytics.balance.available / 100).toFixed(2) : "0.00"
  const totalRevenue = analytics?.recentPayments?.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) || 0
  const formattedRevenue = (totalRevenue / 100).toFixed(2)

  return (
    <div className="min-h-screen bg-black">
      <Navbar />

      <main className="container mx-auto px-6 pt-32 pb-20">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-zinc-400">Manage platform finances, pricing, and analytics</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="border-zinc-800 text-white hover:bg-zinc-800">
              Export Data
            </Button>
          </div>
        </div>

        {/* Financial Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-2">
              <CardDescription className="text-zinc-400 flex items-center justify-between">
                Available Balance
                <DollarSign className="w-4 h-4 text-green-500" />
              </CardDescription>
              <CardTitle className="text-3xl font-bold text-green-400">${availableBalance}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-zinc-500">From Stripe payments</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-2">
              <CardDescription className="text-zinc-400">Total Revenue (Last 10)</CardDescription>
              <CardTitle className="text-3xl font-bold">${formattedRevenue}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-green-500">Recent transactions</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-2">
              <CardDescription className="text-zinc-400">API Costs</CardDescription>
              <CardTitle className="text-3xl font-bold text-red-400">
                ${analytics?.totalCosts?.toFixed(2) || "0.00"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-zinc-500">Replicate, ElevenLabs, DeepL</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-2">
              <CardDescription className="text-zinc-400">Net Profit</CardDescription>
              <CardTitle className="text-3xl font-bold text-blue-400">
                ${(Number(formattedRevenue) - (analytics?.totalCosts || 0)).toFixed(2)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-zinc-500">Revenue - Costs</p>
            </CardContent>
          </Card>
        </div>

        {/* User & Project Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Platform Users</CardTitle>
                  <CardDescription>Total registered accounts</CardDescription>
                </div>
                <Users className="w-8 h-8 text-blue-400" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{analytics?.userCount || 0}</p>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Total Projects</CardTitle>
                  <CardDescription>Videos processed</CardDescription>
                </div>
                <Video className="w-8 h-8 text-purple-400" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{analytics?.projectCount || 0}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-10">
            <PricingEditor />
            <RecentTransactions transactions={analytics?.recentPayments || []} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <CostBreakdown costs={analytics?.costBreakdown || []} />
            
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-500" />
                  Admin Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 bg-yellow-500/5 border border-yellow-500/20 rounded-lg">
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Pricing changes are reflected immediately across all checkout flows.
                  </p>
                </div>
                <div className="p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg">
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Cost tracking updates in real-time as users process videos.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
