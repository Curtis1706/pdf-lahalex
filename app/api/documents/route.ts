import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const documentType = searchParams.get("type")

    console.log("Fetching documents from Supabase...")

    let query = supabaseAdmin.from("documents").select("*").order("created_at", { ascending: false })

    if (documentType && documentType !== "Tous les contenus") {
      query = query.eq("document_type", documentType)
    }

    const { data: documents, error } = await query

    if (error) {
      console.error("Supabase error:", error)
      return NextResponse.json(
        {
          error: "Failed to fetch documents",
          details: error.message,
        },
        { status: 500 },
      )
    }

    console.log(`Found ${documents?.length || 0} documents`)

    return NextResponse.json({
      documents: documents || [],
      success: true,
    })
  } catch (error) {
    console.error("Error in documents API:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
