"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { useState } from "react"
import { Menu, X } from "lucide-react"

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 w-full z-50 bg-black/80 backdrop-blur-md border-b border-white/10 py-5">
      <div className="container mx-auto px-6 flex justify-between items-center">
        <Link href="/" className="flex items-center group relative">
          <div className="relative w-28 h-28 transition-transform duration-300 group-hover:scale-105 z-0">
            <Image src="/images/icon-192x192.png" alt="CrownVid Logo" fill className="object-contain" priority />
          </div>
          <div className="flex flex-col relative -ml-4 z-10">
            <span className="text-4xl font-black tracking-tighter leading-none">
              <span className="text-zinc-200" style={{ WebkitTextStroke: "1px #2563eb" }}>
                Crown
              </span>
              <span className="text-blue-600" style={{ WebkitTextStroke: "0.2px rgba(228, 228, 231, 0.8)" }}>
                Vid
              </span>
              <span className="text-zinc-200 ml-1" style={{ WebkitTextStroke: "1px #2563eb" }}>
                AI
              </span>
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-10">
          <Link href="/features" className="text-zinc-400 hover:text-white transition-colors text-sm font-medium">
            Features
          </Link>
          <Link href="/pricing" className="text-zinc-400 hover:text-white transition-colors text-sm font-medium">
            Pricing
          </Link>
          <Link
            href="/studio"
            className="px-4 py-2 rounded-lg bg-blue-600/10 text-blue-400 hover:text-white hover:bg-blue-600/20 border border-blue-600/20 transition-all text-sm font-bold shadow-[0_0_15px_rgba(37,99,235,0.1)]"
          >
            Enter Studio
          </Link>
          <Link href="/auth/login">
            <Button variant="ghost" className="text-zinc-400 hover:text-white transition-colors text-sm font-medium">
              Sign In
            </Button>
          </Link>
          <Link href="/auth/signup">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 font-bold">Start Free</Button>
          </Link>
        </nav>

        <button
          className="md:hidden text-white p-2"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-zinc-950 border-b border-white/10 py-6 px-6 space-y-4 flex flex-col animate-in slide-in-from-top-2 duration-300">
          <Link
            href="/features"
            className="text-zinc-400 hover:text-white py-2"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Features
          </Link>
          <Link
            href="/pricing"
            className="text-zinc-400 hover:text-white py-2"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Pricing
          </Link>
          <Link
            href="/studio"
            className="text-zinc-400 hover:text-white py-2"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Studio
          </Link>
          <hr className="border-white/5" />
          <Link href="/auth/login" onClick={() => setIsMobileMenuOpen(false)}>
            <Button variant="ghost" className="w-full text-zinc-400 justify-start px-0">
              Sign In
            </Button>
          </Link>
          <Link href="/auth/signup" onClick={() => setIsMobileMenuOpen(false)}>
            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold">Start Free</Button>
          </Link>
        </div>
      )}
    </header>
  )
}
