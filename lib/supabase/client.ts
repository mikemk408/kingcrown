'use client'

import { createBrowserClient } from "@supabase/ssr"

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return document.cookie
            .split('; ')
            .find(row => row.startsWith(name + '='))
            ?.split('=')[1]
        },
        set(name: string, value: string) {
          document.cookie = name + '=' + value
        },
        remove(name: string) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 UTC'
        }
      }
    }
  )
}
