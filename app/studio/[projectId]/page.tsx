"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Share2, Sparkles, CheckCircle2, TrendingUp, Youtube, Loader2 } from "lucide-react"

export default function ProjectExportPage({ params }: { params: { projectId: string } }) {
  const [project, setProject] = useState<any>(null)
  const [connectedAccounts, setConnectedAccounts] = useState<any[]>([])
  const [isPushing, setIsPushing] = useState(false)
  const [pushStatus, setPushStatus] = useState<"idle" | "success" | "error">("idle")
  const supabase = createBrowserClient()
  const [seoPrice, setSeoPrice] = useState<number>(49.0)

  useEffect(() => {
    async function fetchData() {
      const { data: projectData } = await supabase.from("projects").select("*").eq("id", params.projectId).single()
      setProject(projectData)

      const { data: accounts } = await supabase.from("connected_accounts").select("*")
      setConnectedAccounts(accounts || [])

      const { data: seoPricing } = await supabase
        .from("pricing_config")
        .select("amount")
        .eq("product_name", "Professional Video SEO")
        .single()
      setSeoPrice(seoPricing?.amount || 49.0)
    }
    fetchData()
  }, [params.projectId])

  const youtubeAccount = connectedAccounts.find((a) => a.platform === "youtube")

  const handlePushToYoutube = async () => {
    if (!youtubeAccount) return
    setIsPushing(true)
    setPushStatus("idle")

    try {
      const response = await fetch("/api/youtube/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: params.projectId,
          accountId: youtubeAccount.id,
        }),
      })

      if (!response.ok) throw new Error("Push failed")
      setPushStatus("success")
    } catch (error) {
      console.error("[v0] Push Error:", error)
      setPushStatus("error")
    } finally {
      setIsPushing(false)
    }
  }

  if (!project)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-500 w-10 h-10" />
      </div>
    )

  return (
    <div className="min-h-screen bg-background p-6 md:p-10 space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Project Complete</h1>
          <p className="text-muted-foreground mt-1">Ready to share your processed content with the world.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">Download Video</Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
            disabled={!youtubeAccount || isPushing}
            onClick={handlePushToYoutube}
          >
            {isPushing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Youtube className="w-4 h-4 mr-2" />}
            {isPushing ? "Pushing..." : "Push to YouTube"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Preview Section */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-card/50 border-border overflow-hidden">
            <div className="aspect-video bg-black flex items-center justify-center relative group">
              <video src={project.output_url || ""} controls className="w-full h-full object-contain" />
            </div>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <Badge variant="secondary" className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                  {project.status.toUpperCase()}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Processed on {new Date(project.updated_at).toLocaleDateString()}
                </span>
              </div>
              <h2 className="text-xl font-semibold mb-2">{project.name}</h2>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {project.description || "No description provided."}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Share2 className="w-5 h-5 text-blue-500" />
                Linked Social Accounts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-muted/30 border border-border flex items-center justify-between group hover:border-blue-500/50 transition-colors">
                  <div className="flex items-center gap-2">
                    <Youtube className={`w-5 h-5 ${youtubeAccount ? "text-red-500" : "text-zinc-500"}`} />
                    <span className="font-medium">YouTube</span>
                  </div>
                  {youtubeAccount ? (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span className="text-xs text-zinc-400">Connected</span>
                    </div>
                  ) : (
                    <Button size="sm" variant="ghost" className="text-xs" asChild>
                      <a href="/api/auth/youtube/connect">Connect</a>
                    </Button>
                  )}
                </div>
                {/* Instagram */}
                <div className="p-4 rounded-xl bg-muted/30 border border-border flex items-center justify-between group hover:border-blue-500/50 transition-colors">
                  <div className="flex items-center gap-2">
                    <img src="/instagram-icon.png" alt="Instagram" className="w-5 h-5 text-blue-500" />
                    <span className="font-medium">Instagram</span>
                  </div>
                  <Button size="sm" variant="ghost" className="text-xs">
                    Connect
                  </Button>
                </div>
                {/* TikTok */}
                <div className="p-4 rounded-xl bg-muted/30 border border-border flex items-center justify-between group hover:border-blue-500/50 transition-colors">
                  <div className="flex items-center gap-2">
                    <img src="/tiktok-icon.png" alt="TikTok" className="w-5 h-5 text-blue-500" />
                    <span className="font-medium">TikTok</span>
                  </div>
                  <Button size="sm" variant="ghost" className="text-xs">
                    Connect
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* SEO Upsell Section */}
        <div className="space-y-6">
          <Card className="border-blue-500/30 bg-gradient-to-br from-blue-500/10 via-background to-background relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4">
              <Sparkles className="w-6 h-6 text-blue-400 animate-pulse" />
            </div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-400">
                <TrendingUp className="w-5 h-5" />
                Maximize Your Reach
              </CardTitle>
              <CardDescription className="text-blue-100/60">
                Unlock professional SEO embedding for this video.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {[
                  "Optimized metadata & tags",
                  "DeepL verified translation quality",
                  "Proven SEO keywords for region",
                  "Priority server rendering",
                ].map((feature) => (
                  <div key={feature} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-blue-500" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
              <div className="pt-4">
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-bold">${seoPrice.toFixed(2)}</span>
                  <span className="text-muted-foreground text-sm">/one-time</span>
                </div>
                <form action="/api/checkout/seo" method="POST">
                  <input type="hidden" name="projectId" value={params.projectId} />
                  <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20">
                    Apply Professional SEO
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border">
            <CardHeader>
              <CardTitle className="text-lg">Project Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Original Language:</span>
                <span className="font-medium capitalize">{project.source_language || "Auto"}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Target Language:</span>
                <Badge variant="outline" className="text-blue-400 border-blue-500/30">
                  {project.target_language || "N/A"}
                </Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Type:</span>
                <span className="font-medium capitalize">{project.type}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
