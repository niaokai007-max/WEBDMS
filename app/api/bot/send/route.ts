import { NextResponse } from "next/server"
import { getBotConfig, updateBotConfig, addLog } from "@/lib/bot-store"

export async function POST(request: Request) {
  const config = getBotConfig()
  const { message } = await request.json()

  if (!config.isConnected) {
    addLog("error", "Cannot send message: Bot is not connected.")
    return NextResponse.json({ error: "Bot is not connected" }, { status: 400 })
  }

  if (!config.channelId) {
    addLog("error", "Cannot send message: No channel ID configured.")
    return NextResponse.json({ error: "No channel ID configured" }, { status: 400 })
  }

  if (!message?.trim()) {
    return NextResponse.json({ error: "Message is empty" }, { status: 400 })
  }

  try {
    const res = await fetch(
      `https://discord.com/api/v10/channels/${config.channelId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bot ${config.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: message }),
      }
    )

    if (!res.ok) {
      const data = await res.json()
      addLog("error", `Failed to send message: ${data.message || "Unknown error"}`)
      return NextResponse.json({ error: data.message || "Failed to send" }, { status: res.status })
    }

    const data = await res.json()
    updateBotConfig({ message })
    addLog("success", `Message sent to channel ${config.channelId}: "${message.slice(0, 50)}${message.length > 50 ? "..." : ""}"`)

    return NextResponse.json({ success: true, messageId: data.id })
  } catch (err) {
    addLog("error", `Send error: ${err instanceof Error ? err.message : "Unknown error"}`)
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
  }
}
