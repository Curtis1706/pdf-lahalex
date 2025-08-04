import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    const { data: dossier, error } = await supabaseAdmin
      .from("dossiers")
      .select(`
        *,
        dossier_documents(
          document:documents(*)
        )
      `)
      .eq("id", id)
      .single()

    if (error || !dossier) {
      return NextResponse.json({ error: "Dossier not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      dossier: {
        ...dossier,
        documents: dossier.dossier_documents?.map((dd: any) => dd.document) || [],
      },
    })
  } catch (error) {
    console.error("Error fetching dossier:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { nom, description } = body

    const { data: dossier, error } = await supabaseAdmin
      .from("dossiers")
      .update({
        nom,
        description,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single()

    if (error) {
      console.error("Error updating dossier:", error)
      return NextResponse.json({ error: "Failed to update dossier" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      dossier,
    })
  } catch (error) {
    console.error("Error in dossier PUT:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    // Delete dossier documents first
    await supabaseAdmin.from("dossier_documents").delete().eq("dossier_id", id)

    // Delete dossier
    const { error } = await supabaseAdmin.from("dossiers").delete().eq("id", id)

    if (error) {
      console.error("Error deleting dossier:", error)
      return NextResponse.json({ error: "Failed to delete dossier" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: "Dossier deleted successfully",
    })
  } catch (error) {
    console.error("Error in dossier DELETE:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
