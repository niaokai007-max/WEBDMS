// In-memory store for bot configuration (persists during server runtime)
export interface BotConfig {
  token: string
  guildId: string
  channelId: string
  message: string
  isConnected: boolean
}

export interface LogEntry {
  id: string
  timestamp: string
  type: "info" | "success" | "error" | "warning"
  message: string
}

export interface SlashCommand {
  name: string
  description: string
  response: string
  enabled: boolean
}

// Default slash commands
const defaultCommands: SlashCommand[] = [
  {
    name: "hello",
    description: "Send a greeting message",
    response: "Hello! Welcome to the server!",
    enabled: true,
  },
  {
    name: "info",
    description: "Get bot information",
    response: "I am a Discord Bot managed via the web dashboard.",
    enabled: true,
  },
  {
    name: "announce",
    description: "Send an announcement",
    response: "This is an announcement from the bot!",
    enabled: false,
  },
]

let botConfig: BotConfig = {
  token: "",
  guildId: "",
  channelId: "",
  message: "",
  isConnected: false,
}

let logs: LogEntry[] = [
  {
    id: "1",
    timestamp: new Date().toISOString(),
    type: "info",
    message: "Dashboard initialized. Please configure your bot token.",
  },
]

let commands: SlashCommand[] = [...defaultCommands]

export function getBotConfig(): BotConfig {
  return { ...botConfig }
}

export function updateBotConfig(update: Partial<BotConfig>): BotConfig {
  botConfig = { ...botConfig, ...update }
  return { ...botConfig }
}

export function getLogs(): LogEntry[] {
  return [...logs]
}

export function addLog(type: LogEntry["type"], message: string): LogEntry {
  const entry: LogEntry = {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    type,
    message,
  }
  logs = [entry, ...logs].slice(0, 100) // Keep last 100 logs
  return entry
}

export function getCommands(): SlashCommand[] {
  return [...commands]
}

export function updateCommand(name: string, update: Partial<SlashCommand>): SlashCommand[] {
  commands = commands.map((cmd) => (cmd.name === name ? { ...cmd, ...update } : cmd))
  return [...commands]
}

export function addCommand(command: SlashCommand): SlashCommand[] {
  commands = [...commands, command]
  return [...commands]
}
