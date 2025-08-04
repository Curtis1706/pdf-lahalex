import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: dossierId } = await params
    const body = await request.json()
    const { document_id } = body

    if (!document_id) {
      return NextResponse.json({ error: "Document ID is required" }, { status: 400 })
    }

    // Check if document is already in dossier
    const { data: existing } = await supabaseAdmin
      .from("dossier_documents")
      .select("*")
      .eq("dossier_id", dossierId)
      .eq("document_id", document_id)
      .single()

    if (existing) {
      return NextResponse.json({ error: "Document already in dossier" }, { status: 400 })
    }

    const { data: dossierDocument, error } = await supabaseAdmin
      .from("dossier_documents")
      .insert({
        dossier_id: dossierId,
        document_id: document_id,
      })
      .select()
      .single()

    if (error) {
      console.error("Error adding document to dossier:", error)
      return NextResponse.json({ error: "Failed to add document to dossier" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      dossier_document: dossierDocument,
    })
  } catch (error) {
    console.error("Error in dossier documents POST:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: dossierId } = await params
    const { searchParams } = new URL(request.url)
    const documentId = searchParams.get("document_id")

    if (!documentId) {
      return NextResponse.json({ error: "Document ID is required" }, { status: 400 })
    }

    const { error } = await supabaseAdmin
      .from("dossier_documents")
      .delete()
      .eq("dossier_id", dossierId)
      .eq("document_id", documentId)

    if (error) {
      console.error("Error removing document from dossier:", error)
      return NextResponse.json({ error: "Failed to remove document from dossier" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: "Document removed from dossier",
    })
  } catch (error) {
    console.error("Error in dossier documents DELETE:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
