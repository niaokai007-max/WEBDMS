import { NextResponse } from "next/server"
import { getBotConfig, updateBotConfig, addLog } from "@/lib/bot-store"

export async function GET() {
  const config = getBotConfig()
  // Don't expose full token in response
  return NextResponse.json({
    ...config,
    token: config.token ? config.token.slice(0, 10) + "..." : "",
    hasToken: !!config.token,
  })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { token, guildId, channelId } = body

  const update: Record<string, string> = {}
  if (token !== undefined) update.token = token
  if (guildId !== undefined) update.guildId = guildId
  if (channelId !== undefined) update.channelId = channelId

  const config = updateBotConfig(update)
  addLog("info", "Bot configuration updated.")

  return NextResponse.json({
    ...config,
    token: config.token ? config.token.slice(0, 10) + "..." : "",
    hasToken: !!config.token,
  })
}
