"use client"

import { useEffect, useState } from "react"

export function GlobalReachSection() {
  const [rotation, setRotation] = useState(0)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    // Set initial mobile state
    setIsMobile(window.innerWidth < 768)
    
    // Handle resize
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    window.addEventListener('resize', handleResize)
    
    const interval = setInterval(() => {
      setRotation((prev) => (prev + 0.5) % 360)
    }, 50)
    
    return () => {
      clearInterval(interval)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  const languages = [
    { name: "English", speakers: "1.5 Billion", color: "from-blue-500 to-cyan-400" },
    { name: "Mandarin Chinese", speakers: "1.1 Billion", color: "from-red-500 to-orange-400" },
    { name: "Hindi", speakers: "602 Million", color: "from-orange-500 to-yellow-400" },
    { name: "Spanish", speakers: "548 Million", color: "from-yellow-500 to-green-400" },
    { name: "French", speakers: "280 Million", color: "from-blue-600 to-indigo-400" },
    { name: "Arabic", speakers: "274 Million", color: "from-emerald-500 to-teal-400" },
    { name: "Bengali", speakers: "272 Million", color: "from-pink-500 to-rose-400" },
    { name: "Portuguese", speakers: "258 Million", color: "from-green-600 to-emerald-400" },
    { name: "Russian", speakers: "258 Million", color: "from-slate-400 to-slate-600" },
    { name: "Urdu", speakers: "231 Million", color: "from-teal-600 to-cyan-400" },
    { name: "Indonesian", speakers: "199 Million", color: "from-red-600 to-rose-400" },
    { name: "German", speakers: "135 Million", color: "from-amber-600 to-orange-400" },
  ]

  return (
    <section className="py-24 bg-black overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="lg:w-1/2 relative flex justify-center items-center">
            {/* Globe Core */}
            <div className="relative w-[300px] h-[300px] md:w-[450px] md:h-[450px] rounded-full perspective-1000">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-600 via-blue-900 to-black border-2 border-blue-500/30 shadow-[0_0_80px_rgba(59,130,246,0.4)] overflow-hidden">
                <div
                  className="absolute inset-0 opacity-40 bg-[url('/images/image.png')] bg-cover bg-center"
                  style={{ transform: `rotateY(${rotation * 2}deg)` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>

              {/* Rotating Language Banners */}
              {languages.map((lang, idx) => {
                const angle = (idx * (360 / languages.length) + rotation) % 360
                const zIndex = angle > 90 && angle < 270 ? 0 : 20
                const opacity = angle > 90 && angle < 270 ? 0.2 : 1
                const scale = angle > 90 && angle < 270 ? 0.8 : 1.1

                return (
                  <div
                    key={idx}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 pointer-events-none"
                    style={{
                      transform: `rotateY(${angle}deg) translateZ(${isMobile ? 160 : 250}px) scale(${scale})`,
                      zIndex,
                      opacity,
                    }}
                  >
                    <div
                      className={`whitespace-nowrap px-4 py-2 rounded-full bg-gradient-to-r ${lang.color} text-white font-bold text-xs md:text-sm shadow-lg border border-white/20 backdrop-blur-md`}
                    >
                      {lang.name}
                      <span className="ml-2 opacity-80 font-normal">{lang.speakers}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="lg:w-1/2">
            <h2 className="text-4xl md:text-5xl font-bold mb-8 leading-tight">
              One Video. <span className="text-blue-500">Universal Access.</span>
            </h2>
            <p className="text-zinc-400 text-xl mb-10">
              Don't leave billions of views on the table. Translate your content to reach the world's most spoken
              languages instantly.
            </p>
            <div className="grid grid-cols-2 gap-y-6 gap-x-12">
              {languages.map((lang, idx) => (
                <div
                  key={idx}
                  className="group border-l-2 border-blue-500/30 pl-4 hover:border-blue-500 transition-all"
                >
                  <div className="text-lg font-bold text-white group-hover:text-blue-400">{lang.name}</div>
                  <div className="text-sm text-zinc-500 font-medium">{lang.speakers} estimated speakers</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}