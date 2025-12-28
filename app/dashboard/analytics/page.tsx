"use client"

import type React from "react"
import { Suspense } from "react"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Line, LineChart } from "recharts"
import { Youtube, TrendingUp, Clock, Globe, Search } from "lucide-react"

// Mock data for YouTube Channel Analysis
const channelPerformance = [
  { month: "Jan", views: 45000, subs: 1200 },
  { month: "Feb", views: 52000, subs: 1500 },
  { month: "Mar", views: 48000, subs: 1100 },
  { month: "Apr", views: 61000, subs: 2100 },
  { month: "May", views: 75000, subs: 2800 },
  { month: "Jun", views: 89000, subs: 3200 },
]

const seoMetrics = [
  { category: "Titles", score: 85 },
  { category: "Descriptions", score: 72 },
  { category: "Tags", score: 91 },
  { category: "Thumbnails", score: 68 },
  { category: "Captions", score: 95 },
]

function AnalyticsContent() {
  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
          <Youtube className="w-10 h-10 text-red-600" />
          Channel Intelligence
        </h1>
        <p className="text-zinc-400 text-lg">Comparing your content against proven viral patterns.</p>
      </div>

      {/* High Level Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Optimal Post Time"
          value="11:45 AM"
          description="Based on region: North America"
          icon={<Clock className="text-blue-500" />}
        />
        <StatCard
          title="Avg. Vid Length"
          value="8:24"
          description="Optimal for current niche: 10:15"
          icon={<TrendingUp className="text-green-500" />}
        />
        <StatCard
          title="SEO Health"
          value="82/100"
          description="+12% from last month"
          icon={<Search className="text-purple-500" />}
        />
        <StatCard
          title="Global Reach"
          value="14 Languages"
          description="Top new: Spanish, Hindi"
          icon={<Globe className="text-blue-400" />}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Performance Chart */}
        <Card className="bg-zinc-950 border-white/10">
          <CardHeader>
            <CardTitle>Growth Trends</CardTitle>
            <CardDescription>Views vs New Subscribers over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                views: { label: "Views", color: "var(--blue-500)" },
                subs: { label: "Subscribers", color: "var(--blue-400)" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={channelPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="month" stroke="#888" />
                  <YAxis stroke="#888" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="views" stroke="#3b82f6" strokeWidth={3} dot={false} />
                  <Line type="monotone" dataKey="subs" stroke="#60a5fa" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* SEO Score Chart */}
        <Card className="bg-zinc-950 border-white/10">
          <CardHeader>
            <CardTitle>SEO Precision Analysis</CardTitle>
            <CardDescription>Performance breakdown by metadata category</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                score: { label: "Accuracy Score", color: "var(--blue-600)" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={seoMetrics} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="category" type="category" stroke="#888" width={100} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="score" fill="#2563eb" radius={[0, 4, 4, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={null}>
      <AnalyticsContent />
    </Suspense>
  )
}

function StatCard({
  title,
  value,
  description,
  icon,
}: { title: string; value: string; description: string; icon: React.ReactNode }) {
  return (
    <Card className="bg-zinc-950 border-white/10 hover:border-blue-500/30 transition-colors">
      <CardContent className="pt-6">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-white/5 rounded-lg">{icon}</div>
        </div>
        <h3 className="text-zinc-400 text-sm font-medium mb-1">{title}</h3>
        <p className="text-2xl font-black tracking-tight mb-1">{value}</p>
        <p className="text-xs text-zinc-500">{description}</p>
      </CardContent>
    </Card>
  )
}
