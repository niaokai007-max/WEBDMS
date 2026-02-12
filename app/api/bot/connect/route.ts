import { NextResponse } from "next/server"
import { getBotConfig, updateBotConfig, addLog } from "@/lib/bot-store"

export async function POST() {
  const config = getBotConfig()

  if (!config.token) {
    addLog("error", "Cannot connect: No bot token configured.")
    return NextResponse.json({ error: "No bot token configured" }, { status: 400 })
  }

  try {
    // Validate token by calling Discord API
    const res = await fetch("https://discord.com/api/v10/users/@me", {
      headers: {
        Authorization: `Bot ${config.token}`,
      },
    })

    if (!res.ok) {
      const data = await res.json()
      addLog("error", `Connection failed: ${data.message || "Invalid token"}`)
      return NextResponse.json(
        { error: data.message || "Invalid token" },
        { status: 401 }
      )
    }

    const botUser = await res.json()
    updateBotConfig({ isConnected: true })
    addLog("success", `Bot connected as ${botUser.username}#${botUser.discriminator} (ID: ${botUser.id})`)

    return NextResponse.json({
      success: true,
      bot: {
        username: botUser.username,
        id: botUser.id,
        discriminator: botUser.discriminator,
      },
    })
  } catch (err) {
    addLog("error", `Connection error: ${err instanceof Error ? err.message : "Unknown error"}`)
    return NextResponse.json({ error: "Connection failed" }, { status: 500 })
  }
}

export async function DELETE() {
  updateBotConfig({ isConnected: false })
  addLog("info", "Bot disconnected.")
  return NextResponse.json({ success: true })
}
