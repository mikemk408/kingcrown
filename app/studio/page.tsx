"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, Youtube, UserSquare2, Languages, Wand2, CheckCircle2, AlertCircle, Clock } from "lucide-react"

export default function StudioPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("translation")
  const [isLoading, setIsLoading] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [selfieValidated, setSelfieValidated] = useState<boolean | null>(null)

  const [userCredits, setUserCredits] = useState<{
    remaining_minutes: number
    minute_limit: number
    plan_type: string
  } | null>(null)
  const [estimatedMinutes, setEstimatedMinutes] = useState(3)
  const [usageError, setUsageError] = useState<string | null>(null)

  useEffect(() => {
    fetchUserCredits()
  }, [])

  const fetchUserCredits = async () => {
    try {
      const res = await fetch("/api/usage/check")
      if (res.ok) {
        const data = await res.json()
        setUserCredits(data)
      }
    } catch (error) {
      console.error("[v0] Failed to fetch credits:", error)
    }
  }

  const handleProcess = async () => {
    setUsageError(null)

    if (userCredits && userCredits.remaining_minutes < estimatedMinutes) {
      setUsageError(
        `Insufficient minutes. You need ${estimatedMinutes} minutes but only have ${userCredits.remaining_minutes} remaining.`,
      )
      return
    }

    setIsProcessing(true)

    try {
      const projectType = activeTab === "translation" ? "Video Translation" : "Talking Selfie"
      const description = `${projectType} - Estimated ${estimatedMinutes} minutes`

      const usageRes = await fetch("/api/usage/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: `project-${Date.now()}`, // In production, create actual project first
          estimatedMinutes,
          description,
          projectType,
        }),
      })

      if (!usageRes.ok) {
        const error = await usageRes.json()
        setUsageError(error.error || "Failed to process video")
        setIsProcessing(false)
        return
      }

      // Refresh credits after successful deduction
      await fetchUserCredits()

      // Simulating actual processing
      setTimeout(() => {
        setIsProcessing(false)
        router.push("/dashboard")
      }, 3000)
    } catch (error) {
      console.error("[v0] Processing error:", error)
      setUsageError("An unexpected error occurred. Please try again.")
      setIsProcessing(false)
    }
  }

  const validateSelfie = () => {
    setIsLoading(true)
    setTimeout(() => {
      setSelfieValidated(true)
      setIsLoading(false)
    }, 1500)
  }

  return (
    <div className="min-h-screen bg-black">
      <Navbar />

      <main className="container mx-auto px-6 pt-32 pb-20 max-w-5xl">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold mb-3">Creator Studio</h1>
          <p className="text-zinc-400">Transform your content with state-of-the-art AI processing.</p>

          {userCredits && (
            <div className="mt-6 inline-flex items-center gap-3 px-6 py-3 bg-blue-500/10 border border-blue-500/20 rounded-full">
              <Clock className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-medium text-blue-400">
                {userCredits.remaining_minutes} / {userCredits.minute_limit} minutes remaining
              </span>
              <span className="text-xs text-zinc-500">({userCredits.plan_type})</span>
            </div>
          )}
        </div>

        <Tabs defaultValue="translation" className="w-full" onValueChange={setActiveTab}>
          <div className="flex justify-center mb-10">
            <TabsList className="bg-zinc-900 border border-zinc-800 p-1 h-auto">
              <TabsTrigger
                value="translation"
                className="px-8 py-3 data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all"
              >
                <Languages className="w-4 h-4 mr-2" />
                Translation & Dub
              </TabsTrigger>
              <TabsTrigger
                value="lip-sync"
                className="px-8 py-3 data-[state=active]:bg-purple-600 data-[state=active]:text-white transition-all"
              >
                <UserSquare2 className="w-4 h-4 mr-2" />
                Talking Selfie
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            {/* Input Controls */}
            <div className="lg:col-span-3 space-y-8">
              <TabsContent value="translation" className="m-0 space-y-8 animate-in fade-in duration-500">
                <Card className="bg-zinc-900 border-zinc-800">
                  <CardHeader>
                    <CardTitle>Source Media</CardTitle>
                    <CardDescription>Provide the video or audio you want to translate.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-4">
                      <Label>Upload Video/Audio</Label>
                      <div className="border-2 border-dashed border-zinc-800 rounded-xl p-10 flex flex-col items-center justify-center bg-black/50 hover:bg-zinc-800/50 hover:border-blue-500/50 transition-all cursor-pointer group">
                        <Upload className="w-10 h-10 text-zinc-500 mb-4 group-hover:text-blue-400 transition-colors" />
                        <p className="text-sm text-zinc-400 font-medium">Drag and drop or click to upload</p>
                        <p className="text-xs text-zinc-600 mt-2">MP4, MOV, MP3 (Max 500MB)</p>
                      </div>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-zinc-800" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-zinc-900 px-2 text-zinc-500">Or use a link</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="youtube-url">YouTube URL</Label>
                      <div className="flex gap-3">
                        <div className="relative flex-1">
                          <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                          <Input
                            id="youtube-url"
                            placeholder="https://youtube.com/watch?v=..."
                            className="bg-black border-zinc-800 pl-10 h-11"
                          />
                        </div>
                        <Button variant="outline" className="h-11 border-zinc-800 bg-transparent text-white">
                          Import
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-zinc-900 border-zinc-800">
                  <CardHeader>
                    <CardTitle>Translation Options</CardTitle>
                    <CardDescription>Select languages and voice cloning preferences.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Target Language</Label>
                        <Select defaultValue="spanish">
                          <SelectTrigger className="bg-black border-zinc-800 h-11">
                            <SelectValue placeholder="Select language" />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                            <SelectItem value="spanish">Spanish</SelectItem>
                            <SelectItem value="french">French</SelectItem>
                            <SelectItem value="german">German</SelectItem>
                            <SelectItem value="japanese">Japanese</SelectItem>
                            <SelectItem value="hindi">Hindi</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Voice Clone</Label>
                        <Select defaultValue="clone-original">
                          <SelectTrigger className="bg-black border-zinc-800 h-11">
                            <SelectValue placeholder="Select voice" />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                            <SelectItem value="clone-original">Clone Original Voice</SelectItem>
                            <SelectItem value="eleven-professional">Professional Narrator</SelectItem>
                            <SelectItem value="eleven-energetic">Energetic Host</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="lip-sync" className="m-0 space-y-8 animate-in fade-in duration-500">
                <Card className="bg-zinc-900 border-zinc-800">
                  <CardHeader>
                    <CardTitle>Talking Selfie Setup</CardTitle>
                    <CardDescription>Upload a clear face photo and provide the audio script.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-8">
                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <Label>1. Upload Selfie</Label>
                        <div
                          onClick={validateSelfie}
                          className="aspect-square rounded-2xl border-2 border-dashed border-zinc-800 bg-black flex flex-col items-center justify-center hover:border-purple-500/50 transition-all cursor-pointer relative overflow-hidden group"
                        >
                          {selfieValidated ? (
                            <div className="absolute inset-0 bg-green-500/10 flex flex-col items-center justify-center">
                              <CheckCircle2 className="w-12 h-12 text-green-500 mb-2" />
                              <span className="text-xs font-bold text-green-500 uppercase tracking-widest">
                                Validated
                              </span>
                            </div>
                          ) : (
                            <>
                              <Upload className="w-8 h-8 text-zinc-600 mb-2 group-hover:text-purple-400" />
                              <span className="text-xs text-zinc-500">JPG, PNG</span>
                            </>
                          )}
                        </div>
                        {selfieValidated && (
                          <div className="flex items-center gap-2 p-3 bg-green-500/5 border border-green-500/20 rounded-lg">
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                            <span className="text-xs text-zinc-400">Clear face detected. Ready to animate.</span>
                          </div>
                        )}
                        {isLoading && <p className="text-xs text-blue-400 animate-pulse">Running face validation...</p>}
                      </div>

                      <div className="space-y-4">
                        <Label>2. Audio Source</Label>
                        <div className="space-y-4">
                          <div className="p-4 rounded-xl border border-zinc-800 bg-black/30 hover:bg-zinc-800/30 transition-all cursor-pointer">
                            <div className="flex items-center gap-3">
                              <Upload className="w-4 h-4 text-zinc-500" />
                              <span className="text-sm font-medium">Upload Audio</span>
                            </div>
                          </div>
                          <div className="p-4 rounded-xl border border-blue-500/50 bg-blue-500/10 transition-all">
                            <div className="flex items-center gap-3 mb-3">
                              <Languages className="w-4 h-4 text-blue-400" />
                              <span className="text-sm font-bold text-blue-400">Manual Script</span>
                            </div>
                            <textarea
                              placeholder="Type what you want your selfie to say..."
                              className="w-full h-32 bg-black border border-zinc-800 rounded-lg p-3 text-sm text-white resize-none focus:outline-none focus:border-blue-500/50"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {usageError && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-red-500">Unable to Process</p>
                    <p className="text-xs text-zinc-400 mt-1">{usageError}</p>
                    <Button
                      variant="link"
                      className="text-xs text-red-400 hover:text-red-300 p-0 h-auto mt-2"
                      onClick={() => router.push("/pricing")}
                    >
                      Upgrade your plan →
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <Button
                  onClick={handleProcess}
                  disabled={isProcessing || (userCredits && userCredits.remaining_minutes < estimatedMinutes)}
                  size="lg"
                  className={`${activeTab === "translation" ? "bg-blue-600 hover:bg-blue-700" : "bg-purple-600 hover:bg-purple-700"} text-white font-bold h-14 px-12 shadow-xl shadow-blue-500/10 disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {isProcessing ? (
                    <>
                      <Wand2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-5 h-5 mr-2" />
                      Generate Processed Video
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Preview & Status */}
            <div className="lg:col-span-2 space-y-8">
              <Card className="bg-zinc-900 border-zinc-800 overflow-hidden sticky top-32">
                <CardHeader className="bg-zinc-950 border-b border-zinc-800">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Live Preview</CardTitle>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                      <span className="text-[10px] uppercase font-bold text-blue-500 tracking-widest">
                        Awaiting Input
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="aspect-video bg-black flex items-center justify-center border-b border-zinc-800">
                    {isProcessing ? (
                      <div className="text-center">
                        <div className="relative w-20 h-20 mx-auto mb-6">
                          <div className="absolute inset-0 rounded-full border-4 border-blue-500/10 border-t-blue-500 animate-spin" />
                          <div className="absolute inset-3 rounded-full border-4 border-blue-500/10 border-b-blue-500 animate-spin-slow" />
                        </div>
                        <p className="text-sm font-bold text-zinc-400">Rendering high-quality video...</p>
                        <p className="text-[10px] text-zinc-600 uppercase tracking-widest mt-2">
                          Whisper V3 & Wav2Lip active
                        </p>
                      </div>
                    ) : (
                      <div className="text-center p-10">
                        <VideoIcon className="w-16 h-16 text-zinc-800 mx-auto mb-4" />
                        <p className="text-zinc-500 text-sm">Upload media to see preview here</p>
                      </div>
                    )}
                  </div>

                  <div className="p-6 space-y-6">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-500">Estimated duration</span>
                      <span className="text-white font-mono">02:45</span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-500">Minutes required</span>
                      <span className="text-blue-400 font-bold">{estimatedMinutes} min</span>
                    </div>

                    <div className="pt-4 border-t border-zinc-800">
                      <div className="flex items-center gap-3 p-4 bg-zinc-800/30 rounded-xl border border-zinc-800">
                        <AlertCircle className="w-5 h-5 text-zinc-500" />
                        <p className="text-xs text-zinc-400 leading-relaxed">
                          Processing usually takes 2-3x the video length. We'll email you when it's ready.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </Tabs>
      </main>
    </div>
  )
}

function VideoIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
      />
    </svg>
  )
}
