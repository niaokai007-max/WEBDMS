import { NextResponse } from "next/server"
import { getLogs } from "@/lib/bot-store"

export async function GET() {
  return NextResponse.json(getLogs())
}
