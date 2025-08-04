import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: documentId } = await params

    // Fetch document details
    const { data: document, error: docError } = await supabaseAdmin
      .from("documents")
      .select("*")
      .eq("id", documentId)
      .single()

    if (docError || !document) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 })
    }

    // Fetch sections
    const { data: sections, error: sectionsError } = await supabaseAdmin
      .from("sections")
      .select("*")
      .eq("document_id", documentId)
      .order("start_index", { ascending: true })

    if (sectionsError) {
      console.error("Error fetching sections:", sectionsError)
      return NextResponse.json({ error: "Failed to fetch sections" }, { status: 500 })
    }

    // Process sections to create proper hierarchy
    const processedSections = processSectionsHierarchy(sections || [])

    // Fetch processed content
    const { data: processedContent, error: contentError } = await supabaseAdmin
      .from("processed_content")
      .select("*")
      .eq("document_id", documentId)
      .single()

    if (contentError) {
      console.error("Error fetching processed content:", contentError)
    }

    // Fetch recommendations
    const { data: recommendations, error: recError } = await supabaseAdmin
      .from("recommendations")
      .select(`
        *,
        recommended_document:documents!recommendations_recommended_document_id_fkey(*)
      `)
      .eq("document_id", documentId)

    if (recError) {
      console.error("Error fetching recommendations:", recError)
    }

    // Mock data for decisions and versions (in a real app, these would come from the database)
    const decisions = [
      {
        id: "1",
        court: "Cour d'appel, Dijon, Chambre correctionnelle",
        date: "13 Septembre 2018",
        number: "18/537",
        type: "Analyse JurisData"
      },
      {
        id: "2", 
        court: "Cour d'appel, Nancy, 5e chambre commerciale",
        date: "30 Mars 2016",
        number: "15/00985",
        type: "Analyse JurisData"
      }
    ]

    const versions = [
      {
        id: "1",
        date: "13/10/2013",
        description: "Version actuelle",
        isCurrent: true
      },
      {
        id: "2",
        date: "01/01/2002", 
        description: "Version précédente",
        isCurrent: false
      }
    ]

    return NextResponse.json({
      document,
      sections: processedSections,
      processedContent: processedContent || null,
      recommendations: recommendations || [],
      decisions,
      versions
    })
  } catch (error) {
    console.error("Error in document API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// Function to process sections and create proper hierarchy (exactement comme l'image)
function processSectionsHierarchy(sections: any[]) {
  const processedSections = []
  
  for (let i = 0; i < sections.length; i++) {
    const section = sections[i]
    
    // Determine the level based on the title pattern (exactement comme l'image)
    let level = 0
    const title = section.title || ""
    
    // Hiérarchie exacte comme l'image : Partie → Livre → Titre → Article
    if (title.match(/^PARTIE\s+LÉGISLATIVE/i) || title.match(/^PARTIE\s+RÉGLEMENTAIRE/i)) {
      level = 1 // Partie législative
    } else if (title.match(/^LIVRE\s+/i)) {
      level = 2 // LIVRE Ier, LIVRE II, etc.
    } else if (title.match(/^TITRE\s+/i)) {
      level = 3 // TITRE Ier, TITRE II, etc.
    } else if (title.match(/^CHAPITRE\s+/i)) {
      level = 4 // CHAPITRE (si présent)
    } else if (title.match(/^SECTION\s+/i)) {
      level = 5 // SECTION (si présent)
    } else if (title.match(/^SOUS[-\s]SECTION\s+/i)) {
      level = 6 // SOUS-SECTION (si présent)
    } else if (title.match(/^PARAGRAPHE\s+/i) || title.match(/^PARA\.\s+/i)) {
      level = 7 // PARAGRAPHE (si présent)
    } else if (title.match(/^Article\s+L\.\s*\d+/i) || title.match(/^Art\.\s*L\.\s*\d+/i) || 
               title.match(/^Article\s+\d+/i) || title.match(/^Art\.\s*\d+/i)) {
      level = 8 // Article L. 210-1, Article L. 210-2, etc.
    } else if (title.match(/^[a-z]\)\s+/i) || title.match(/^\d+°\s+/i)) {
      level = 9 // Alinéas
    } else {
      // Default level based on existing level or 0
      level = section.level || 0
    }
    
    // Améliorer le titre pour l'affichage
    let displayTitle = title
    if (title.match(/^Art\.\s*L\.\s*\d+/i)) {
      displayTitle = title.replace(/^Art\.\s*L\./, 'Article L.')
    } else if (title.match(/^Art\.\s*\d+/i)) {
      displayTitle = title.replace(/^Art\./, 'Article ')
    }
    
    processedSections.push({
      ...section,
      level,
      title: displayTitle,
      // Ensure content is an array
      content: Array.isArray(section.content) ? section.content : [section.content || ""]
    })
  }
  
  return processedSections
}
