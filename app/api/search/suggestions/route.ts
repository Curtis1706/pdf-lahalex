import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { searchService } from "@/lib/search-service"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q") || ""
    const limit = parseInt(searchParams.get("limit") || "5")

    if (!query.trim() || query.length < 2) {
      return NextResponse.json({ suggestions: [] })
    }

    // Charger les documents et sections
    const { data: documents } = await supabaseAdmin
      .from("documents")
      .select("*")
      .order("created_at", { ascending: false })

    const { data: sections } = await supabaseAdmin
      .from("sections")
      .select("*")
      .order("level", { ascending: true })

    // Indexer les données
    searchService.indexDocuments(documents || [], sections || [])

    // Obtenir les suggestions
    const suggestions = searchService.getSearchSuggestions(query, limit)

    return NextResponse.json({
      suggestions,
      query,
      total: suggestions.length
    })

  } catch (error) {
    console.error("❌ Erreur suggestions:", error)
    return NextResponse.json(
      { error: "Erreur lors de la récupération des suggestions" },
      { status: 500 }
    )
  }
} 