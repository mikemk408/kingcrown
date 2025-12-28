import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { getYouTubeChannelInfo } from "@/lib/youtube"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")
  const state = searchParams.get("state") // This is the user ID

  if (!code || !state) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?error=missing_code`)
  }

  try {
    // Exchange code for tokens
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${process.env.NEXT_PUBLIC_SITE_URL}/api/auth/youtube/callback`,
        grant_type: "authorization_code",
      }),
    })

    const tokens = await response.json()
    if (!response.ok) throw new Error(tokens.error_description || "Token exchange failed")

    // Get Channel Info
    const channelInfo = await getYouTubeChannelInfo(tokens.access_token)

    // Store in database using a service role client or admin privileges
    // Since we're in an API route, we can use the server client
    const supabase = await createServerClient()

    const { error } = await supabase.from("connected_accounts").upsert({
      user_id: state,
      platform: "youtube",
      platform_account_id: channelInfo.id,
      platform_account_name: channelInfo.title,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_at: new Date(Date.now() + tokens.expires_in * 1000).toISOString(),
      metadata: {
        thumbnail: channelInfo.thumbnail,
        statistics: channelInfo.statistics,
      },
    })

    if (error) throw error

    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?success=youtube_connected`)
  } catch (error: any) {
    console.error("[v0] YouTube Callback Error:", error)
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?error=youtube_connection_failed`)
  }
}
