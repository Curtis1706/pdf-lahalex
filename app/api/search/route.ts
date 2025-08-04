import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { searchService } from "@/lib/search-service"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q") || ""
    const limit = parseInt(searchParams.get("limit") || "20")
    const documentType = searchParams.get("documentType")
    const language = searchParams.get("language")
    const articles = searchParams.get("articles")?.split(",") || []
    const chapters = searchParams.get("chapters")?.split(",") || []

    if (!query.trim()) {
      return NextResponse.json({ results: [], total: 0 })
    }

    // Charger les documents et sections depuis la base de données
    const { data: documents } = await supabaseAdmin
      .from("documents")
      .select("*")
      .order("created_at", { ascending: false })

    const { data: sections } = await supabaseAdmin
      .from("sections")
      .select("*")
      .order("level", { ascending: true })

    // Indexer les données pour la recherche
    searchService.indexDocuments(documents || [], sections || [])

    // Effectuer la recherche
    const results = searchService.advancedSearch({
      query,
      documentType: documentType || undefined,
      articles: articles.length > 0 ? articles : undefined,
      chapters: chapters.length > 0 ? chapters : undefined,
      language: language || undefined,
      limit
    })

    return NextResponse.json({
      results,
      total: results.length,
      query,
      filters: {
        documentType,
        language,
        articles,
        chapters
      }
    })

  } catch (error) {
    console.error("❌ Erreur recherche:", error)
    return NextResponse.json(
      { error: "Erreur lors de la recherche" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { query, filters = {}, limit = 20 } = body

    if (!query?.trim()) {
      return NextResponse.json({ results: [], total: 0 })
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

    // Recherche avancée
    const results = searchService.advancedSearch({
      query,
      documentType: filters.documentType,
      dateRange: filters.dateRange,
      articles: filters.articles,
      chapters: filters.chapters,
      language: filters.language,
      limit
    })

    return NextResponse.json({
      results,
      total: results.length,
      query,
      filters
    })

  } catch (error) {
    console.error("❌ Erreur recherche avancée:", error)
    return NextResponse.json(
      { error: "Erreur lors de la recherche avancée" },
      { status: 500 }
    )
  }
} 