import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const offset = Number.parseInt(searchParams.get("offset") || "0")

    const { data: historique, error } = await supabaseAdmin
      .from("user_activity")
      .select(`
        *,
        document:documents(*)
      `)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      console.error("Error fetching historique:", error)
      return NextResponse.json({ error: "Failed to fetch historique" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      historique: historique || [],
    })
  } catch (error) {
    console.error("Error in historique API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { document_id, action, duration_seconds, search_query } = body

    if (!document_id || !action) {
      return NextResponse.json({ error: "Document ID and action are required" }, { status: 400 })
    }

    const { data: activity, error } = await supabaseAdmin
      .from("user_activity")
      .insert({
        document_id,
        action,
        duration_seconds: duration_seconds || 0,
        search_query: search_query || null,
        user_agent: request.headers.get("user-agent") || null,
        ip_address: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || null,
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating activity:", error)
      return NextResponse.json({ error: "Failed to create activity" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      activity,
    })
  } catch (error) {
    console.error("Error in historique POST:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
