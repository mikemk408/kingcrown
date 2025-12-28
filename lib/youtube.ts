export async function getYouTubeChannelInfo(accessToken: string) {
  const response = await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })

  const data = await response.json()
  if (!response.ok) throw new Error(data.error?.message || "Failed to fetch channel info")

  const channel = data.items?.[0]
  return {
    id: channel?.id,
    title: channel?.snippet?.title,
    thumbnail: channel?.snippet?.thumbnails?.default?.url,
    statistics: channel?.statistics,
  }
}

export async function uploadToYouTube(accessToken: string, videoUrl: string, title: string, description: string) {
  // In a real implementation, you'd fetch the video blob and use the YouTube Upload API.
  // For this demo, we'll simulate the upload process.
  console.log(`[v0] Simulating YouTube upload for video: ${title}`)

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 2000))

  return {
    id: `yt_${Math.random().toString(36).substring(7)}`,
    status: "success",
  }
}
