import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Zap, History } from "lucide-react"

export async function UsageStats() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch usage from the new user_credits table
  const { data: credits } = await supabase.from("user_credits").select("*").eq("user_id", user.id).single()

  // Fetch recent usage history
  const { data: history } = await supabase
    .from("usage_history")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(3)

  const used = credits?.used_minutes || 0
  const limit = credits?.total_minutes_limit || 20
  const percentage = Math.min((used / limit) * 100, 100)
  const remaining = Math.max(limit - used, 0)

  return (
    <div className="space-y-6">
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-400" />
            Usage & Credits
          </CardTitle>
          <CardDescription className="capitalize">{credits?.plan_type || "Free"} Plan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-zinc-400">Minutes used</span>
                <span className="text-white font-bold">
                  {used.toFixed(1)} / {limit} min
                </span>
              </div>
              <div className="h-2 bg-black rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${percentage}%` }} />
              </div>
              <p className="text-[10px] text-zinc-500 text-right">{remaining.toFixed(1)} minutes remaining</p>
            </div>

            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold">
              Upgrade for More Minutes
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <History className="w-4 h-4 text-zinc-400" />
            Recent Usage
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {history && history.length > 0 ? (
            <div className="divide-y divide-zinc-800">
              {history.map((item) => (
                <div key={item.id} className="p-4 flex justify-between items-center hover:bg-white/5 transition-colors">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-white capitalize">{item.processing_type}</span>
                    <span className="text-[10px] text-zinc-500">{new Date(item.created_at).toLocaleDateString()}</span>
                  </div>
                  <span className="text-xs font-mono text-blue-400">-{item.minutes_consumed.toFixed(1)}m</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-zinc-500">No usage recorded yet.</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
