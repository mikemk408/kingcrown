export async function translateWithDeepSeek(text: string, targetLanguage: string) {
  const response = await fetch(`${process.env.DEEPSEEK_BASE_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'user',
          content: `Translate this text to ${targetLanguage}: ${text}`
        }
      ],
    }),
  })

  const data = await response.json()
  return data.choices[0].message.content
}