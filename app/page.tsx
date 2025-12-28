import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import Image from "next/image"
import { RevenueCalculator } from "@/components/revenue-calculator"
import { GrowthStatCards } from "@/components/growth-stat-cards"
import { FOMOBanner } from "@/components/fomo-banner"
import { GlobalReachSection } from "@/components/global-reach-section"

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="pt-32">
        {/* Hero Section */}
        <section className="container mx-auto px-6 py-20 text-center max-w-4xl">
          <div className="inline-block bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded-full px-5 py-2 text-sm font-semibold mb-8 animate-fade-in">
            New: AI Talking Avatars now live 🚀
          </div>

          <h1 className="text-6xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1]">
            Scale Your Content <br />
            <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
              Globally with AI
            </span>
          </h1>

          <p className="text-xl text-zinc-400 mb-12 leading-relaxed">
            Automatically translate, dub, and lip-sync your videos. Connect your socials to analyze metrics and reach
            millions of new subscribers.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-6 mb-20">
            <Link href="/auth/signup">
              <Button
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-10 h-16 font-bold shadow-lg shadow-blue-500/20"
              >
                Start Growing Now
              </Button>
            </Link>
            <Link href="#pricing">
              <Button
                size="lg"
                variant="outline"
                className="border-zinc-800 text-zinc-300 hover:bg-white/5 text-lg px-10 h-16 font-semibold bg-transparent"
              >
                View Pricing
              </Button>
            </Link>
          </div>

          <p className="text-zinc-500 text-sm mb-12 animate-pulse">
            Ready to build? Access the <span className="text-blue-400 font-semibold">CrownVid Studio</span> from the
            menu tab above.
          </p>

          {/* Studio Preview Image */}
          <div className="relative mx-auto max-w-5xl rounded-2xl border border-white/10 bg-zinc-900/50 p-4 shadow-2xl">
            <div className="aspect-video relative rounded-xl overflow-hidden bg-black border border-white/5">
              <video className="w-full h-full object-cover" controls poster="/crownvid-platform-demo-poster.jpg">
                <source src="/videos/demo.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>

          {/* Growth Stats Section */}
          <section className="bg-black py-20 border-y border-white/5">
            <div className="container mx-auto px-6">
              <div className="text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-bold mb-4">The Numbers Don't Lie</h2>
                <p className="text-zinc-400 text-lg">Real data from successful multilingual creators</p>
              </div>
              <GrowthStatCards />
            </div>
          </section>

          {/* Global Reach Section */}
          <GlobalReachSection />

          {/* Revenue Calculator Section */}
          <section className="py-24 bg-gradient-to-b from-black to-zinc-950">
            <div className="container mx-auto px-6">
              <div className="text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-bold mb-4">
                  See Your <span className="text-blue-400">Revenue Potential</span>
                </h2>
                <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
                  Discover how much more you could be earning by reaching global audiences in their native languages
                </p>
              </div>
              <RevenueCalculator />
            </div>
          </section>

          {/* FOMO Banner Section */}
          <section className="py-16 bg-zinc-950 border-y border-white/5">
            <div className="container mx-auto px-6">
              <FOMOBanner />
            </div>
          </section>

          {/* Pricing Section */}
          <section id="pricing" className="bg-zinc-950 py-32 border-y border-white/5">
            <div className="container mx-auto px-6">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-4">Enterprise Grade Pricing</h2>
                <p className="text-blue-400 text-xl font-bold tracking-widest uppercase">Select your path to growth</p>
              </div>

              <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {/* Free Plan */}
                <div className="bg-black border border-white/10 rounded-2xl p-10 hover:border-blue-500/50 transition-all group">
                  <h3 className="text-2xl font-bold mb-2">Free</h3>
                  <p className="text-zinc-500 mb-8">Perfect for testing the waters</p>
                  <div className="text-5xl font-extrabold mb-8">
                    $0 <span className="text-lg text-zinc-500">/mo</span>
                  </div>
                  <ul className="space-y-4 mb-10 text-zinc-400">
                    <li className="flex items-center gap-3">
                      <span className="text-green-500 font-bold">✓</span> 20 min / month
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-green-500 font-bold">✓</span> Basic SEO Analysis
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-green-500 font-bold">✓</span> Talking Selfie (Trial)
                    </li>
                  </ul>
                  <Button className="w-full bg-zinc-900 hover:bg-zinc-800 text-white h-14 font-bold">
                    Current Plan
                  </Button>
                </div>

                {/* Pro Plan */}
                <div className="bg-black border-2 border-blue-600 rounded-2xl p-10 relative shadow-2xl shadow-blue-500/10 scale-105">
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-6 py-1 rounded-full text-sm font-bold">
                    MOST POPULAR
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Pro</h3>
                  <p className="text-zinc-500 mb-8">For serious creators</p>
                  <div className="text-5xl font-extrabold mb-8">
                    $49 <span className="text-lg text-zinc-500">/mo</span>
                  </div>
                  <ul className="space-y-4 mb-10 text-zinc-400">
                    <li className="flex items-center gap-3">
                      <span className="text-green-500 font-bold">✓</span> 500 min / month
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-green-500 font-bold">✓</span> Advanced Channel Analytics
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-green-500 font-bold">✓</span> 4K Quality Dubbing
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-green-500 font-bold">✓</span> Priority Rendering
                    </li>
                  </ul>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white h-14 font-bold">
                    Get Started
                  </Button>
                </div>

                {/* Enterprise Plan */}
                <div className="bg-black border border-white/10 rounded-2xl p-10 hover:border-blue-500/50 transition-all">
                  <h3 className="text-2xl font-bold mb-2">Enterprise</h3>
                  <p className="text-zinc-500 mb-8">For teams and agencies</p>
                  <div className="text-5xl font-extrabold mb-8">
                    $199 <span className="text-lg text-zinc-500">/mo</span>
                  </div>
                  <ul className="space-y-4 mb-10 text-zinc-400">
                    <li className="flex items-center gap-3">
                      <span className="text-green-500 font-bold">✓</span> Unlimited Minutes
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-green-500 font-bold">✓</span> API Access
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-green-500 font-bold">✓</span> Dedicated Account Manager
                    </li>
                  </ul>
                  <Button className="w-full bg-zinc-900 hover:bg-zinc-800 text-white h-14 font-bold">
                    Contact Sales
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </section>
      </main>

      <footer className="bg-black border-t border-white/10 py-16">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative w-12 h-12">
              <Image src="/images/icon-192x192.png" alt="CrownVid Logo" fill className="object-contain" />
            </div>
            <span className="text-2xl font-black tracking-tighter">
              <span className="text-blue-500">C</span>rownVid <span className="text-blue-600 text-xs">AI</span>
            </span>
          </Link>
          <p className="text-zinc-500 text-sm">© 2025 CrownVid AI Platform.</p>
          <div className="flex gap-8 text-zinc-500 text-sm">
            <Link href="#" className="hover:text-white transition-colors">
              Terms
            </Link>
            <Link href="#" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="#" className="hover:text-white transition-colors">
              Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
