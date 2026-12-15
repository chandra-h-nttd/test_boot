import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ status: "ok", mode: process.env.OPENAI_API_KEY ? "ai" : "demo" });
}
