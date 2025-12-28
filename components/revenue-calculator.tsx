"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"

// Top 12 most spoken languages with estimated speakers and average YouTube CPM
const LANGUAGES = [
  { name: "English", speakers: 1500000000, cpm: 3.5, flag: "🇬🇧" },
  { name: "Mandarin", speakers: 1100000000, cpm: 2.8, flag: "🇨🇳" },
  { name: "Hindi", speakers: 600000000, cpm: 1.2, flag: "🇮🇳" },
  { name: "Spanish", speakers: 560000000, cpm: 2.5, flag: "🇪🇸" },
  { name: "French", speakers: 280000000, cpm: 3.2, flag: "🇫🇷" },
  { name: "Arabic", speakers: 274000000, cpm: 2.1, flag: "🇸🇦" },
  { name: "Bengali", speakers: 270000000, cpm: 0.9, flag: "🇧🇩" },
  { name: "Portuguese", speakers: 260000000, cpm: 2.3, flag: "🇵🇹" },
  { name: "Russian", speakers: 258000000, cpm: 1.8, flag: "🇷🇺" },
  { name: "Japanese", speakers: 125000000, cpm: 4.2, flag: "🇯🇵" },
  { name: "German", speakers: 100000000, cpm: 3.8, flag: "🇩🇪" },
  { name: "Korean", speakers: 81000000, cpm: 3.1, flag: "🇰🇷" },
]

export function RevenueCalculator() {
  const [views, setViews] = useState(100000)
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(["English"])

  // Calculate revenue based on views and CPM
  const calculateRevenue = (viewCount: number, cpm: number) => {
    return ((viewCount * cpm) / 1000).toFixed(2)
  }

  // Get current language data
  const currentLang = LANGUAGES.find((l) => l.name === selectedLanguages[0]) || LANGUAGES[0]
  const currentRevenue = Number.parseFloat(calculateRevenue(views, currentLang.cpm))

  // Toggle language selection
  const toggleLanguage = (langName: string) => {
    if (selectedLanguages.includes(langName)) {
      setSelectedLanguages(selectedLanguages.filter((l) => l !== langName))
    } else {
      setSelectedLanguages([...selectedLanguages, langName])
    }
  }

  // Calculate total potential with selected languages
  const totalPotentialRevenue = selectedLanguages.reduce((acc, langName) => {
    const lang = LANGUAGES.find((l) => l.name === langName)
    if (!lang) return acc
    // Assume user captures same % of audience in new market
    return acc + Number.parseFloat(calculateRevenue(views, lang.cpm))
  }, 0)

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      {/* Main Calculator Card */}
      <Card className="bg-gradient-to-br from-blue-950/50 to-black border-blue-500/30 p-8">
        <h3 className="text-3xl font-bold mb-6 text-center">
          Calculate Your <span className="text-blue-400">Global Revenue Potential</span>
        </h3>

        <div className="space-y-6">
          {/* View Count Slider */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <label className="text-lg font-semibold text-zinc-300">Monthly Views</label>
              <span className="text-2xl font-bold text-blue-400">{views.toLocaleString()}</span>
            </div>
            <Slider
              value={[views]}
              onValueChange={(value) => setViews(value[0])}
              min={10000}
              max={10000000}
              step={10000}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-zinc-500 mt-2">
              <span>10K</span>
              <span>10M</span>
            </div>
          </div>

          {/* Current Revenue Display */}
          <div className="bg-black/50 rounded-xl p-6 border border-blue-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-400 mb-1">Current Monthly Revenue ({currentLang.name})</p>
                <p className="text-4xl font-black text-white">${currentRevenue}</p>
              </div>
              <div className="text-6xl">{currentLang.flag}</div>
            </div>
          </div>

          {/* Potential with Multiple Languages */}
          {selectedLanguages.length > 1 && (
            <div className="bg-gradient-to-r from-green-950/50 to-emerald-950/50 rounded-xl p-6 border border-green-500/30 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-400 mb-1 font-semibold">
                    Potential Revenue with {selectedLanguages.length} Languages
                  </p>
                  <p className="text-4xl font-black text-green-400">${totalPotentialRevenue.toFixed(2)}</p>
                  <p className="text-xs text-green-300/60 mt-2">
                    +${(totalPotentialRevenue - currentRevenue).toFixed(2)} more per month
                  </p>
                </div>
                <div className="text-5xl">🌍</div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Language Selection Grid */}
      <div>
        <h4 className="text-2xl font-bold mb-4 text-center">
          Add Languages to <span className="text-blue-400">Expand Your Reach</span>
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {LANGUAGES.map((lang) => {
            const isSelected = selectedLanguages.includes(lang.name)
            const projectedRevenue = Number.parseFloat(calculateRevenue(views, lang.cpm))

            return (
              <Card
                key={lang.name}
                onClick={() => toggleLanguage(lang.name)}
                className={`p-5 cursor-pointer transition-all hover:scale-105 ${
                  isSelected
                    ? "bg-blue-600/20 border-blue-500 shadow-lg shadow-blue-500/20"
                    : "bg-black/50 border-white/10 hover:border-blue-500/50"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl">{lang.flag}</span>
                  {isSelected && <span className="text-green-400 font-bold text-xl">✓</span>}
                </div>
                <h5 className="font-bold text-lg mb-1">{lang.name}</h5>
                <p className="text-xs text-zinc-500 mb-3">{(lang.speakers / 1000000).toFixed(0)}M speakers</p>
                <div className="border-t border-white/10 pt-3">
                  <p className="text-xs text-zinc-400">Potential Revenue</p>
                  <p className="text-xl font-bold text-blue-400">${projectedRevenue}</p>
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
