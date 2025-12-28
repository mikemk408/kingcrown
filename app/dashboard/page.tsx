import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Video, TrendingUp, Languages, UserSquare2, ArrowUpRight, Globe } from "lucide-react"
import { UsageStats } from "@/components/dashboard/usage-stats"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch recent projects
  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  // Fetch analytics summary
  const { data: analytics } = await supabase
    .from("analytics_data")
    .select("*")
    .eq("user_id", user.id)
    .order("analyzed_at", { ascending: false })
    .single()

  return (
    <div className="min-h-screen bg-black">
      <Navbar />

      <main className="container mx-auto px-6 pt-32 pb-20">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">Welcome back, {user.user_metadata?.display_name || "Creator"}!</h1>
            <p className="text-zinc-400">Manage your projects and track your channel performance.</p>
          </div>
          <div className="flex gap-4">
            <Link href="/studio">
              <Button
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-10 py-6 text-lg shadow-[0_0_30px_rgba(37,99,235,0.3)] border-b-4 border-blue-800 active:border-b-0 active:translate-y-1 transition-all"
              >
                <Video className="w-6 h-6 mr-3" />
                ENTER STUDIO
              </Button>
            </Link>
          </div>
        </div>

        {/* Analytics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-2">
              <CardDescription className="text-zinc-400 flex items-center justify-between">
                Subscribers
                <TrendingUp className="w-4 h-4 text-green-500" />
              </CardDescription>
              <CardTitle className="text-3xl font-bold">
                {analytics?.subscriber_count?.toLocaleString() || "0"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-green-500">+{analytics?.subscriber_growth_30d || "0"} in last 30 days</p>
            </CardContent>
          </Card>
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-2">
              <CardDescription className="text-zinc-400">Total Views</CardDescription>
              <CardTitle className="text-3xl font-bold">{analytics?.total_views?.toLocaleString() || "0"}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-zinc-500">Across all connected socials</p>
            </CardContent>
          </Card>
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-2">
              <CardDescription className="text-zinc-400">Growth Score</CardDescription>
              <CardTitle className="text-3xl font-bold text-blue-400">{analytics?.growth_score || "8.4"}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-zinc-500">Based on engagement rates</p>
            </CardContent>
          </Card>
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-2">
              <CardDescription className="text-zinc-400">Optimal Post Time</CardDescription>
              <CardTitle className="text-3xl font-bold">6:00 PM</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-zinc-500">In your local timezone</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Actions */}
          <div className="lg:col-span-2 space-y-10">
            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Link href="/studio?tool=translation">
                <Card className="bg-zinc-900 border-zinc-800 hover:border-blue-500/50 transition-all cursor-pointer group">
                  <CardContent className="p-8">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors">
                      <Languages className="w-6 h-6 text-blue-400 group-hover:text-white" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Translate & Dub</h3>
                    <p className="text-zinc-400 text-sm">
                      Translate your videos into 140+ languages with AI voice cloning.
                    </p>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/studio?tool=lip-sync">
                <Card className="bg-zinc-900 border-zinc-800 hover:border-purple-500/50 transition-all cursor-pointer group">
                  <CardContent className="p-8">
                    <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-6 group-hover:bg-purple-600 transition-colors">
                      <UserSquare2 className="w-6 h-6 text-purple-400 group-hover:text-white" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Talking Selfie</h3>
                    <p className="text-zinc-400 text-sm">
                      Animate any photo with your voice using AI lip-sync technology.
                    </p>
                  </CardContent>
                </Card>
              </Link>
            </div>

            {/* Recent Projects */}
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader className="border-b border-zinc-800 pb-6">
                <div className="flex items-center justify-between">
                  <CardTitle>Recent Projects</CardTitle>
                  <Link href="/projects" className="text-sm text-blue-400 hover:text-blue-300">
                    View all
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {projects && projects.length > 0 ? (
                  <div className="divide-y divide-zinc-800">
                    {projects.map((project) => (
                      <div
                        key={project.id}
                        className="p-6 flex items-center justify-between hover:bg-white/5 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded bg-zinc-800 flex items-center justify-center text-zinc-500">
                            <Video className="w-6 h-6" />
                          </div>
                          <div>
                            <h4 className="font-bold text-white">{project.title}</h4>
                            <div className="flex items-center gap-3 text-xs text-zinc-500 mt-1">
                              <span className="capitalize">{project.project_type.replace("_", " ")}</span>
                              <span>•</span>
                              <span>{new Date(project.created_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              project.status === "completed"
                                ? "bg-green-500/10 text-green-500"
                                : project.status === "failed"
                                  ? "bg-red-500/10 text-red-500"
                                  : "bg-blue-500/10 text-blue-500 animate-pulse"
                            }`}
                          >
                            {project.status}
                          </span>
                          <ArrowUpRight className="w-4 h-4 text-zinc-500" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-12 text-center">
                    <Video className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
                    <p className="text-zinc-500">No projects yet. Start by creating one!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            <UsageStats />

            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg">Growth Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-lg">
                  <div className="flex items-start gap-3">
                    <TrendingUp className="w-4 h-4 text-blue-400 mt-1" />
                    <div>
                      <h5 className="text-sm font-bold text-blue-400 mb-1">Increase Frequency</h5>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Your engagement peaks when you post at least 3 times per week.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Globe className="w-4 h-4 text-blue-400 mt-1" />
                    <div>
                      <h5 className="text-sm font-bold text-blue-400 mb-1">Go Global</h5>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Translating your top videos to Spanish could increase views by 25%.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
