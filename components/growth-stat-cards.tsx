'use client'

import { Card } from "@/components/ui/card"
import Image from "next/image"

export function GrowthStatCards() {
  const stats = [
    {
      stat: "412%",
      label: "Average view increase for multilingual creators",
      source: "YouTube Creator Report 2024",
      image: "/images/thumbs-up-creator.png",
    },
    {
      stat: "87%",
      label: "of top creators publish in 3+ languages",
      source: "Social Blade Analytics",
      image: "/images/coffee-creator.png",
    },
    {
      stat: "5.2x",
      label: "faster subscriber growth with translated content",
      source: "TubeBuddy Research 2024",
      image: "/images/retro-creator.png",
    },
  ]

  return (
    <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
      {stats.map((item, index) => (
        <Card
          key={index}
          className="bg-gradient-to-br from-zinc-900 to-black border-blue-500/20 p-8 hover:border-blue-500/50 transition-all hover:scale-105 flex flex-col items-center group"
        >
          <div
            className={`relative w-[480px] h-[480px] mx-auto mb-6 creator-glow ${
              index === 0 ? "animate-float" : index === 1 ? "animate-float-delayed-1" : "animate-float-delayed-2"
            }`}
          >
            <Image src={item.image || "/placeholder.svg"} alt="Creator success" fill className="object-contain" />
          </div>
          <div className="text-center">
            <div className="text-6xl font-black text-blue-400 mb-3">{item.stat}</div>
            <p className="text-zinc-300 font-semibold mb-4 leading-tight text-lg">{item.label}</p>
            <p className="text-sm text-zinc-600 italic">— {item.source}</p>
          </div>
        </Card>
      ))}
    </div>
  )
}
