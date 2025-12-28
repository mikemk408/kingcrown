'use client'

export function FOMOBanner() {
  return (
    <div className="bg-gradient-to-r from-red-950/30 via-orange-950/30 to-yellow-950/30 border border-orange-500/30 rounded-2xl p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-4">
        <span className="text-4xl">⚡</span>
        <h3 className="text-2xl font-bold">Don't Leave Money on the Table</h3>
      </div>
      <p className="text-zinc-300 text-lg leading-relaxed">
        While you're reading this, creators using multilingual content are reaching{" "}
        <span className="text-orange-400 font-bold">73% more viewers</span> and earning{" "}
        <span className="text-orange-400 font-bold">4.3x more revenue</span> than single-language channels. Every day
        you wait is another day of lost growth.
      </p>
    </div>
  )
}
