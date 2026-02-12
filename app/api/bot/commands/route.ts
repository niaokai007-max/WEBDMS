import { NextResponse } from "next/server"
import {
  getCommands,
  updateCommand,
  addCommand,
  addLog,
  getBotConfig,
} from "@/lib/bot-store"

export async function GET() {
  return NextResponse.json(getCommands())
}

export async function POST(request: Request) {
  const body = await request.json()
  const { action } = body

  if (action === "toggle") {
    const { name, enabled } = body
    const commands = updateCommand(name, { enabled })
    addLog("info", `Command /${name} ${enabled ? "enabled" : "disabled"}.`)
    return NextResponse.json(commands)
  }

  if (action === "add") {
    const { command } = body
    const commands = addCommand(command)
    addLog("success", `New command /${command.name} created.`)
    return NextResponse.json(commands)
  }

  if (action === "register") {
    const config = getBotConfig()
    if (!config.isConnected || !config.token) {
      addLog("error", "Cannot register commands: Bot is not connected.")
      return NextResponse.json({ error: "Bot is not connected" }, { status: 400 })
    }

    const commands = getCommands().filter((cmd) => cmd.enabled)
    const discordCommands = commands.map((cmd) => ({
      name: cmd.name,
      description: cmd.description,
      type: 1, // CHAT_INPUT
    }))

    try {
      // Get bot application ID first
      const meRes = await fetch("https://discord.com/api/v10/users/@me", {
        headers: { Authorization: `Bot ${config.token}` },
      })

      if (!meRes.ok) {
        addLog("error", "Failed to get bot info for command registration.")
        return NextResponse.json({ error: "Failed to get bot info" }, { status: 500 })
      }

      const botUser = await meRes.json()
      const appId = botUser.id

      // Register commands globally (or to guild if specified)
      const url = config.guildId
        ? `https://discord.com/api/v10/applications/${appId}/guilds/${config.guildId}/commands`
        : `https://discord.com/api/v10/applications/${appId}/commands`

      const res = await fetch(url, {
        method: "PUT",
        headers: {
          Authorization: `Bot ${config.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(discordCommands),
      })

      if (!res.ok) {
        const data = await res.json()
        addLog("error", `Command registration failed: ${data.message || "Unknown error"}`)
        return NextResponse.json({ error: data.message || "Registration failed" }, { status: res.status })
      }

      const registered = await res.json()
      addLog(
        "success",
        `${registered.length} slash command(s) registered ${config.guildId ? `to guild ${config.guildId}` : "globally"}.`
      )
      return NextResponse.json({ success: true, count: registered.length })
    } catch (err) {
      addLog("error", `Registration error: ${err instanceof Error ? err.message : "Unknown error"}`)
      return NextResponse.json({ error: "Registration failed" }, { status: 500 })
    }
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 })
}
