import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { safePdfParse } from "@/lib/pdf-utils"
import { extractPDFTextWithPdfJS, extractPDFMetadata } from "@/lib/pdf-utils-new"
import { extractPDFTextWithFallback, extractPDFMetadataFallback } from "@/lib/pdf-utils-fallback"
import { extractPDFTextSimple, extractPDFMetadataSimple } from "@/lib/pdf-utils-simple"

export async function POST(request: NextRequest) {
  try {
    // Check admin password
    const adminPassword = request.headers.get("x-admin-password")
    console.log("Received password:", adminPassword)
    console.log("Expected password:", process.env.ADMIN_PASSWORD)

    if (adminPassword !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    console.log(`📁 Processing file: ${file.name} (${file.size} bytes)`)

    // Clean filename for Supabase Storage
    const cleanFileName = file.name
      .replace(/[^a-zA-Z0-9.-]/g, "_")
      .replace(/\s+/g, "_")
      .replace(/_+/g, "_")
      .toLowerCase()

    const fileName = `${Date.now()}-${cleanFileName}`

    console.log(`📝 Cleaned filename: ${fileName}`)

    // Upload file to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage.from("pdfs").upload(fileName, file, {
      cacheControl: "3600",
      upsert: false,
    })

    if (uploadError) {
      console.error("Upload error:", uploadError)
      return NextResponse.json({ error: "Failed to upload file" }, { status: 500 })
    }

    console.log("✅ File uploaded to storage")

    // Process the PDF with pdfjs-dist
    const fileBuffer = await file.arrayBuffer()
    const pdfExtractionResult = await tryPDFExtraction(Buffer.from(fileBuffer), file.name)

    if (!pdfExtractionResult.success) {
      console.error("PDF extraction failed:", pdfExtractionResult.error)
      return NextResponse.json({ error: pdfExtractionResult.error || "Failed to extract PDF" }, { status: 500 })
    }

    // Enhance with AI
    const enhancedData = await enhanceWithAIUnlimited(pdfExtractionResult.data, file.name)

    // Save document to database
    const { data: document, error: docError } = await supabaseAdmin
      .from("documents")
      .insert({
        title:
          enhancedData.structured.metadata?.documentTitle ||
          enhancedData.structured.metadata?.subject ||
          file.name.replace(".pdf", ""),
        filename: file.name,
        file_path: uploadData.path,
        file_size: file.size,
        document_type: enhancedData.structured.metadata?.documentType || "Document",
        language: enhancedData.structured.metadata?.language || "Français",
        subject:
          enhancedData.structured.metadata?.subject ||
          enhancedData.structured.metadata?.documentTitle ||
          file.name.replace(".pdf", ""),
        num_pages: enhancedData.numPages,
        total_sections: enhancedData.structured.sections.length,
        estimated_reading_time: enhancedData.structured.estimatedReadingTime,
        processing_method: enhancedData.processingMethod,
        ai_enhanced: enhancedData.aiEnhanced,
      })
      .select()
      .single()

    if (docError) {
      console.error("Document save error:", docError)
      return NextResponse.json({ error: "Failed to save document" }, { status: 500 })
    }

    console.log("✅ Document saved to database")

    // Save sections
    if (enhancedData.structured.sections && enhancedData.structured.sections.length > 0) {
      const sectionsToInsert = enhancedData.structured.sections.map((section: any) => ({
        document_id: document.id,
        title: section.title || "Section sans titre",
        content: Array.isArray(section.content) ? section.content : [section.content || ""],
        level: section.level || 1,
        type: section.type || "content",
        start_index: section.startIndex || 0,
        page_num: section.pageNum || 1,
      }))

      const { error: sectionsError } = await supabaseAdmin.from("sections").insert(sectionsToInsert)

      if (sectionsError) {
        console.error("Sections save error:", sectionsError)
      } else {
        console.log("✅ Sections saved to database")
      }
    }

    // Save processed content (full text, potentially AI-cleaned)
    const { error: contentError } = await supabaseAdmin.from("processed_content").insert({
      document_id: document.id,
      full_text: enhancedData.text || "",
      metadata: enhancedData.structured.metadata || {},
    })

    if (contentError) {
      console.error("Content save error:", contentError)
    } else {
      console.log("✅ Content saved to database")
    }

    console.log("✅ Document processing completed")

    // Generate recommendations (async)
    generateRecommendations(document.id).catch(console.error)

    return NextResponse.json({
      success: true,
      document,
      message: "Document uploaded and processed successfully",
    })
  } catch (error) {
    console.error("Error in upload API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// --- Fonctions de traitement PDF et IA ---

async function tryPDFExtraction(dataBuffer: Buffer, fileName: string) {
  try {
    console.log("📄 Lecture du fichier PDF...")
    console.log("⚡ Extraction du texte avec pdf-parse (simple)...")
    
    // Utiliser pdf-parse simple pour l'extraction
    const pdfResult = await extractPDFTextSimple(dataBuffer, fileName)
    console.log(`✅ pdf-parse simple réussi: ${pdfResult.text.length} caractères, ${pdfResult.numPages} pages`)

    // Extraire les métadonnées
    const metadata = await extractPDFMetadataSimple(dataBuffer)

    // Analyser et structurer le texte
    const structuredData = analyzeAndStructureText(pdfResult.text, pdfResult.numPages)

    return {
      success: true,
      data: {
        text: pdfResult.text,
        numPages: pdfResult.numPages,
        info: metadata,
        metadata: metadata,
        pages: pdfResult.pages,
        structured: {
          sections: structuredData.sections,
          totalLines: structuredData.totalLines,
          estimatedReadingTime: structuredData.estimatedReadingTime,
          metadata: structuredData.metadata,
        },
        aiEnhanced: false,
        processingMethod: "pdf-parse-simple",
      },
      error: null,
    }
  } catch (error) {
    console.error("❌ Erreur extraction PDF:", error)
    return {
      success: false,
      data: null,
      error: error instanceof Error ? error.message : "Erreur extraction PDF inconnue",
    }
  }
}

async function enhanceWithAIUnlimited(pdfParseData: any, fileName: string) {
  console.log("🤖 Amélioration du contenu pdf-parse avec IA (traitement intelligent)...")
  try {
    const originalText = pdfParseData.text
    const textLength = originalText.length
    console.log(`📊 Taille du texte: ${textLength} caractères`)

    // Stratégie selon la taille du texte
    if (textLength <= 30000) {
      // Petit document: traitement direct
      console.log("📝 Document petit/moyen: traitement direct")
      return await enhanceSmallDocument(pdfParseData, fileName)
    } else if (textLength <= 100000) {
      // Document moyen: traitement par sections
      console.log("📚 Document moyen: traitement par sections")
      return await enhanceMediumDocument(pdfParseData, fileName)
    } else {
      // Gros document: traitement par chunks intelligents
      console.log("📖 Gros document: traitement par chunks intelligents")
      return await enhanceLargeDocument(pdfParseData, fileName)
    }
  } catch (error) {
    console.error("❌ Erreur amélioration IA:", error)
    // IMPORTANT: En cas d'erreur, retourner les données pdf-parse COMPLÈTES
    console.log("🔄 Fallback vers données pdf-parse complètes")
    return {
      ...pdfParseData,
      aiEnhanced: false,
      processingMethod: "pdf-parse-only-fallback",
      structured: {
        ...pdfParseData.structured,
        metadata: {
          ...pdfParseData.structured.metadata,
          aiImprovements: ["AI enhancement failed, falling back to raw pdf-parse data"],
        },
      },
    }
  }
}

async function enhanceSmallDocument(pdfParseData: any, fileName: string) {
  try {
    const result = await generateText({
      model: openai("gpt-4o-mini"),
      messages: [
        {
          role: "system",
          content: `Tu es un expert en analyse et structuration de documents juridiques français.
          
          RÈGLES ABSOLUES :
          1. **FIDÉLITÉ TOTALE** : Ne JAMAIS supprimer, résumer, paraphraser ou modifier le contenu. Chaque mot, chaque phrase, chaque article doit être conservé exactement tel quel.
          2. **NETTOYAGE UNIQUEMENT** : Supprime seulement les en-têtes/pieds de page répétitifs comme "www.droit-afrique.com Bénin Code foncier et domanial" et les numéros de page isolés.
          3. **STRUCTURATION PRÉCISE** : Identifie et structure selon la hiérarchie juridique française :
             - Niveau 1 : TITRE (ex: "Titre 1 - Des dispositions générales")
             - Niveau 2 : CHAPITRE (ex: "Chapitre 1 - De l'objet, du champ d'application")
             - Niveau 3 : SECTION (ex: "Section 1 - De la propriété par succession")
             - Niveau 4 : SOUS-SECTION (ex: "Sous-section 1 - ...")
             - Niveau 5 : PARAGRAPHE (ex: "Paragraphe 1 - Du bail emphytéotique")
             - Niveau 6 : ARTICLE (ex: "Art.1.- Le présent Code...")
          4. **NUMÉROS DE PAGE PRÉCIS** : Pour chaque section, indique le numéro de page exact où elle commence.
          5. **CONTENU COMPLET** : Chaque section doit contenir TOUT le texte qui lui appartient, sans rien omettre.
          
          RÉPONSE JSON STRICTE avec cette structure exacte :
          {
            "cleanedText": "texte complet nettoyé des en-têtes/pieds de page uniquement",
            "sections": [
              {
                "title": "titre exact de la section",
                "content": ["paragraphe 1 complet", "paragraphe 2 complet", "..."],
                "level": 1-6,
                "type": "titre|chapitre|section|sous-section|paragraphe|article",
                "pageNum": numéro_de_page_exact
              }
            ],
            "metadata": {
              "documentTitle": "titre du document",
              "documentType": "Code juridique",
              "subject": "sujet principal",
              "language": "Français"
            }
          }`,
        },
        {
          role: "user",
          content: `Fichier: ${fileName}
          
          Analyse et structure ce texte juridique en respectant ABSOLUMENT les règles ci-dessus :
          
          ${pdfParseData.text}`,
        },
      ],
      temperature: 0.1,
    })

    // Nettoyer la réponse IA (enlever les blocs markdown si présents)
    let cleanedResponse = result.text.trim()
    if (cleanedResponse.startsWith("```json")) {
      cleanedResponse = cleanedResponse.replace(/^```json\s*/, "").replace(/\s*```$/, "")
    } else if (cleanedResponse.startsWith("```")) {
      cleanedResponse = cleanedResponse.replace(/^```\s*/, "").replace(/\s*```$/, "")
    }

    console.log("🧹 Réponse IA nettoyée, tentative de parsing...")
    const aiAnalysis = JSON.parse(cleanedResponse)

    return {
      text: aiAnalysis.cleanedText || pdfParseData.text, // Fallback to original
      numPages: pdfParseData.numPages,
      info: pdfParseData.info,
      metadata: pdfParseData.metadata,
      structured: {
        sections: aiAnalysis.sections || pdfParseData.structured.sections, // Use AI sections or fallback
        totalLines: aiAnalysis.cleanedText
          ? aiAnalysis.cleanedText.split("\n").length
          : pdfParseData.structured.totalLines,
        estimatedReadingTime: Math.ceil((aiAnalysis.cleanedText || pdfParseData.text).split(" ").length / 200),
        metadata: {
          ...pdfParseData.structured.metadata,
          ...aiAnalysis.metadata,
          aiImprovements: aiAnalysis.metadata?.aiImprovements || [],
        },
      },
      aiEnhanced: true,
      processingMethod: "pdf-parse-enhanced-small",
    }
  } catch (error) {
    console.error("❌ Erreur traitement petit document:", error)
    throw error // Propager l'erreur pour le fallback global
  }
}

async function enhanceMediumDocument(pdfParseData: any, fileName: string) {
  try {
    console.log("📚 Traitement par sections pour document moyen...")
    // Diviser le texte en sections logiques
    const sections = pdfParseData.structured.sections
    const enhancedSections = []
    let allAiImprovements: string[] = []

    // Traiter chaque section individuellement
    for (let i = 0; i < sections.length; i++) {
      const section = sections[i]
      const sectionText = `${section.title}\n\n${section.content.join("\n\n")}`
      console.log(`🔄 Traitement section ${i + 1}/${sections.length}: ${section.title.substring(0, 50)}...`)

      try {
        const result = await generateText({
          model: openai("gpt-4o-mini"),
          messages: [
            {
              role: "system",
              content: `Améliore ce fragment de document en corrigeant les erreurs d'extraction et en améliorant la structure.
              GARDE TOUT LE CONTENU. Réponds avec un JSON:
              {
                "title": "titre amélioré",
                "content": ["paragraphe 1", "paragraphe 2"],
                "pageNum": 1, // Numéro de page de début de cette section
                "aiImprovements": ["amélioration 1"]
              }`,
            },
            {
              role: "user",
              content: `Section à améliorer:\n\n${sectionText}`,
            },
          ],
          temperature: 0.1,
        })
        // Nettoyer la réponse IA
        let cleanedResponse = result.text.trim()
        if (cleanedResponse.startsWith("```json")) {
          cleanedResponse = cleanedResponse.replace(/^```json\s*/, "").replace(/\s*```$/, "")
        } else if (cleanedResponse.startsWith("```")) {
          cleanedResponse = cleanedResponse.replace(/^```\s*/, "").replace(/\s*```$/, "")
        }
        const enhancedSection = JSON.parse(cleanedResponse)
        enhancedSections.push({
          ...section,
          title: enhancedSection.title || section.title,
          content: enhancedSection.content || section.content,
          pageNum: enhancedSection.pageNum || section.pageNum, // Use AI pageNum or fallback
        })
        if (enhancedSection.aiImprovements) {
          allAiImprovements = allAiImprovements.concat(enhancedSection.aiImprovements)
        }
      } catch (sectionError) {
        console.log(`⚠️ Erreur section ${i + 1}, conservation de l'original`)
        enhancedSections.push(section) // Keep original in case of error
      }
    }

    // Reconstruct the full text from enhanced sections
    const enhancedText = enhancedSections
      .map((section) => `${section.title}\n\n${section.content.join("\n\n")}`)
      .join("\n\n")

    // Re-analyze the enhanced text to get final structured data (especially for overall metadata)
    const reanalyzedData = analyzeAndStructureText(enhancedText, pdfParseData.numPages)

    return {
      text: enhancedText,
      numPages: pdfParseData.numPages,
      info: pdfParseData.info,
      metadata: pdfParseData.metadata,
      structured: {
        sections: enhancedSections, // Use the section-by-section enhanced sections
        totalLines: reanalyzedData.totalLines,
        estimatedReadingTime: reanalyzedData.estimatedReadingTime,
        metadata: {
          ...pdfParseData.structured.metadata,
          ...reanalyzedData.metadata, // Overlay re-analyzed metadata
          aiImprovements: allAiImprovements.length > 0 ? allAiImprovements : ["Amélioration par sections"],
        },
      },
      aiEnhanced: true,
      processingMethod: "pdf-parse-enhanced-sections",
    }
  } catch (error) {
    console.error("❌ Erreur traitement document moyen:", error)
    throw error // Propager l'erreur pour le fallback global
  }
}

async function enhanceLargeDocument(pdfParseData: any, fileName: string) {
  try {
    console.log("📖 Traitement par chunks intelligents pour gros document...")
    const originalText = pdfParseData.text
    const chunkSize = 25000 // Taille de chunk sécurisée
    const chunks = []
    const allAiImprovements: string[] = []

    // Divide into intelligent chunks (by paragraphs)
    const paragraphs = originalText.split("\n\n")
    let currentChunk = ""
    let chunkIndex = 0

    for (const paragraph of paragraphs) {
      if (currentChunk.length + paragraph.length > chunkSize && currentChunk.length > 0) {
        chunks.push({ index: chunkIndex++, text: currentChunk.trim() })
        currentChunk = paragraph
      } else {
        currentChunk += (currentChunk ? "\n\n" : "") + paragraph
      }
    }
    // Add the last chunk
    if (currentChunk.trim()) {
      chunks.push({ index: chunkIndex, text: currentChunk.trim() })
    }

    console.log(`📊 Document divisé en ${chunks.length} chunks`)

    const enhancedChunks = []
    // Process each chunk
    for (const chunk of chunks) {
      console.log(`🔄 Traitement chunk ${chunk.index + 1}/${chunks.length}...`)
      try {
        const result = await generateText({
          model: openai("gpt-4o-mini"),
          messages: [
            {
              role: "system",
              content: `Améliore ce fragment de document en corrigeant les erreurs d'extraction.
              GARDE TOUT LE CONTENU. Réponds avec le texte amélioré uniquement.`,
            },
            {
              role: "user",
              content: `Fragment à améliorer:

${chunk.text}`,
            },
          ],
          temperature: 0.1,
        })
        enhancedChunks.push(result.text)
        allAiImprovements.push(`Chunk ${chunk.index + 1} amélioré`)
      } catch (chunkError) {
        console.log(`⚠️ Erreur chunk ${chunk.index + 1}, conservation de l'original`)
        enhancedChunks.push(chunk.text) // Keep original in case of error
        allAiImprovements.push(`Chunk ${chunk.index + 1} non amélioré (erreur)`)
      }
    }

    // Recombine all chunks
    const enhancedText = enhancedChunks.join("\n\n")

    // Re-analyze the enhanced text to get structured data
    const reanalyzedData = analyzeAndStructureText(enhancedText, pdfParseData.numPages)

    return {
      text: enhancedText,
      numPages: pdfParseData.numPages,
      info: pdfParseData.info,
      metadata: pdfParseData.metadata,
      structured: {
        sections: reanalyzedData.sections,
        totalLines: reanalyzedData.totalLines,
        estimatedReadingTime: Math.ceil(enhancedText.split(" ").length / 200),
        metadata: {
          ...pdfParseData.structured.metadata,
          ...reanalyzedData.metadata,
          aiImprovements:
            allAiImprovements.length > 0
              ? allAiImprovements
              : [`Amélioration par ${chunks.length} chunks intelligents`],
        },
      },
      aiEnhanced: true,
      processingMethod: "pdf-parse-enhanced-chunks",
    }
  } catch (error) {
    console.error("❌ Erreur traitement gros document:", error)
    throw error // Propager l'erreur pour le fallback global
  }
}

// Fonction d'analyse et de structuration améliorée (adaptée pour pdf-parse)
function analyzeAndStructureText(fullText: string, numPages: number) {
  const sections: any[] = []
  let currentSection: any = null
  let sectionCounter = 0

  // Clean the full text once for overall metadata extraction
  const cleanedFullText = fullText
    .replace(/www\.droit-afrique\.com\s*Bénin\s*Code foncier et domanial\s*\d*/gi, "")
    .replace(/Code foncier et domanial\s*\d+/gi, "")
    .replace(/^\s*\d+\s*$/gm, "") // Remove isolated page numbers

  const lines = cleanedFullText.split("\n").filter((line) => line.trim().length > 0)
  const totalLines = lines.length

  // Helper to finalize and push a section
  const finalizeCurrentSection = () => {
    if (currentSection && currentSection.content.length > 0) {
      sections.push(currentSection)
    }
  }

  // Add a section for "SOMMAIRE" if it exists
  if (cleanedFullText.includes("SOMMAIRE")) {
    currentSection = {
      id: `section-${sectionCounter++}`,
      title: "SOMMAIRE",
      content: [],
      level: 0,
      type: "sommaire",
      startIndex: sectionCounter - 1,
      pageNum: 1, // Assuming sommaire starts on page 1
    }
    sections.push(currentSection)
    currentSection = null // Reset currentSection
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    const sectionInfo = detectSection(line)

    if (sectionInfo.isSection) {
      // Finalize the previous section before starting a new one
      finalizeCurrentSection()

      // Estimate page number based on line index
      const estimatedPageNum = Math.max(1, Math.ceil(((i + 1) / totalLines) * numPages))

      // Start a new section
      currentSection = {
        id: `section-${sectionCounter++}`, // Client-side ID for React keys
        title: sectionInfo.title,
        content: [],
        level: sectionInfo.level,
        type: sectionInfo.type,
        startIndex: sectionCounter - 1, // Use the value before increment
        pageNum: estimatedPageNum, // Estimated page number
      }
    } else {
      // If no section detected, add to current section's content
      if (currentSection) {
        currentSection.content.push(line)
      } else {
        // If no section has been started yet (beginning of document),
        // create a default "Contenu principal" section for initial content
        currentSection = {
          id: `section-${sectionCounter++}`,
          title: "Contenu principal",
          content: [line],
          level: 1,
          type: "content",
          startIndex: sectionCounter - 1,
          pageNum: 1, // Assumed to start on page 1
        }
      }
    }
  }

  // Finalize the very last section after loop finishes
  finalizeCurrentSection()

  // Ensure there's at least one section if content exists but no specific sections were detected
  if (sections.length === 0 && cleanedFullText.trim().length > 0) {
    sections.push({
      id: `section-${sectionCounter++}`,
      title: "Contenu principal",
      content: cleanedFullText.split("\n").filter((line) => line.trim().length > 0),
      level: 1,
      type: "content",
      startIndex: 0,
      pageNum: 1,
    })
  }

  // Métadonnées de base
  const documentType = detectDocumentType(cleanedFullText)
  const language = detectLanguage(cleanedFullText)
  const subject = extractSubject(cleanedFullText, "")

  return {
    sections: sections,
    totalLines: lines.length,
    estimatedReadingTime: Math.ceil(cleanedFullText.split(" ").length / 200),
    metadata: {
      documentType,
      language,
      subject,
      totalSections: sections.length,
    },
  }
}

// Fonction de détection des sections considérablement améliorée
function detectSection(line: string) {
  // Patterns pour la hiérarchie juridique française (exactement comme l'image)
  const patterns = [
    // Niveau 1 : PARTIE LÉGISLATIVE
    { regex: /^PARTIE\s+LÉGISLATIVE/i, level: 1, type: "partie" },
    { regex: /^PARTIE\s+RÉGLEMENTAIRE/i, level: 1, type: "partie" },

    // Niveau 2 : LIVRE
    { regex: /^LIVRE\s+([IVX\d]+(?:\s*bis)?)\s*[:.]?\s*(.+)/i, level: 2, type: "livre" },
    { regex: /^LIVRE\s+([IVX\d]+(?:\s*bis)?)\s*[-–—]\s*(.+)/i, level: 2, type: "livre" },

    // Niveau 3 : TITRE
    { regex: /^TITRE\s+([IVX\d]+(?:\s*bis)?)\s*[:.]?\s*(.+)/i, level: 3, type: "titre" },
    { regex: /^TITRE\s+([IVX\d]+(?:\s*bis)?)\s*[-–—]\s*(.+)/i, level: 3, type: "titre" },

    // Niveau 4 : CHAPITRE
    { regex: /^CHAPITRE\s+([IVX\d]+(?:\s*bis)?)\s*[:.]?\s*(.+)/i, level: 4, type: "chapitre" },
    { regex: /^CHAPITRE\s+([IVX\d]+(?:\s*bis)?)\s*[-–—]\s*(.+)/i, level: 4, type: "chapitre" },

    // Niveau 5 : SECTION
    { regex: /^SECTION\s+([IVX\d]+(?:\s*bis)?)\s*[:.]?\s*(.+)/i, level: 5, type: "section" },
    { regex: /^SECTION\s+([IVX\d]+(?:\s*bis)?)\s*[-–—]\s*(.+)/i, level: 5, type: "section" },

    // Niveau 6 : SOUS-SECTION
    { regex: /^SOUS[-\s]SECTION\s+([IVX\d]+(?:\s*bis)?)\s*[:.]?\s*(.+)/i, level: 6, type: "sous-section" },
    { regex: /^SOUS[-\s]SECTION\s+([IVX\d]+(?:\s*bis)?)\s*[-–—]\s*(.+)/i, level: 6, type: "sous-section" },

    // Niveau 7 : PARAGRAPHE
    { regex: /^PARAGRAPHE\s+([IVX\d]+(?:\s*bis)?)\s*[:.]?\s*(.+)/i, level: 7, type: "paragraphe" },
    { regex: /^PARAGRAPHE\s+([IVX\d]+(?:\s*bis)?)\s*[-–—]\s*(.+)/i, level: 7, type: "paragraphe" },
    { regex: /^PARA\.?\s+([IVX\d]+(?:\s*bis)?)\s*[:.]?\s*(.+)/i, level: 7, type: "paragraphe" },

    // Niveau 8 : ARTICLE (patterns multiples pour couvrir toutes les variantes)
    { regex: /^Article\s+L\.\s*(\d+(?:-\d+)?(?:\s*bis)?)\s*[:.]?\s*(.+)/i, level: 8, type: "article" },
    { regex: /^Article\s+L\.\s*(\d+(?:-\d+)?(?:\s*bis)?)\s*[-–—]\s*(.+)/i, level: 8, type: "article" },
    { regex: /^Art\.\s*L\.\s*(\d+(?:-\d+)?(?:\s*bis)?)\s*[:.]?\s*(.+)/i, level: 8, type: "article" },
    { regex: /^Art\.\s*L\.\s*(\d+(?:-\d+)?(?:\s*bis)?)\s*[-–—]\s*(.+)/i, level: 8, type: "article" },
    { regex: /^Article\s+(\d+(?:\s*bis)?)\s*[:.]?\s*(.+)/i, level: 8, type: "article" },
    { regex: /^Article\s+(\d+(?:\s*bis)?)\s*[-–—]\s*(.+)/i, level: 8, type: "article" },
    { regex: /^Art\.?\s*(\d+(?:\s*bis)?)\s*[:.]?\s*(.+)/i, level: 8, type: "article" },
    { regex: /^Art\.?\s*(\d+(?:\s*bis)?)\s*[-–—]\s*(.+)/i, level: 8, type: "article" },

    // Niveau 9 : SOUS-PARAGRAPHE
    { regex: /^Sous\s+paragraphe\s+([IVX\d]+(?:\s*bis)?)\s*[:.]?\s*(.+)/i, level: 9, type: "sous-paragraphe" },
  ]

  // Test each pattern
  for (const pattern of patterns) {
    const match = line.match(pattern.regex)
    if (match) {
      return {
        isSection: true,
        title: line.trim(),
        level: pattern.level,
        type: pattern.type,
      }
    }
  }

  // Check for all-caps titles (but not articles or simple numbers)
  if (
    line.length > 10 &&
    line.length < 150 &&
    line === line.toUpperCase() &&
    !line.match(/^[•◦▪▫‣⁃\-*\d]/) && // Not a bullet or number list item
    !line.match(/^ART\.?\s*\d+/i) && // Not an article
    !line.match(/^\d+\s*$/) // Not just a number
  ) {
    return {
      isSection: true,
      title: line.trim(),
      level: 2, // Default to level 2 for general all-caps titles
      type: "titre-majuscule",
    }
  }

  return {
    isSection: false,
    title: line.trim(),
    level: 0,
    type: "content",
  }
}

function detectDocumentType(text: string): string {
  const patterns = [
    { pattern: /CODE\s+(CIVIL|PÉNAL|COMMERCIAL|DOMANIAL|FONCIER)/i, type: "Code juridique" },
    { pattern: /LOI\s+N°?\s*\d+/i, type: "Loi" },
    { pattern: /DÉCRET\s+N°?\s*\d+/i, type: "Décret" },
    { pattern: /ORDONNANCE\s+N°?\s*\d+/i, type: "Ordonnance" },
    { pattern: /JURISPRUDENCE|ARRÊT|DÉCISION/i, type: "Jurisprudence" },
  ]

  for (const { pattern, type } of patterns) {
    if (pattern.test(text)) {
      return type
    }
  }

  return "Document"
}

function detectLanguage(text: string): string {
  const frenchWords = ["le", "la", "les", "de", "du", "des", "et", "ou", "que", "qui", "article", "chapitre"]
  const sample = text.substring(0, 5000).toLowerCase()
  const words = sample.split(/\s+/)

  let frenchCount = 0
  for (const word of words) {
    if (frenchWords.includes(word)) frenchCount++
  }

  return frenchCount > 10 ? "Français" : "Indéterminé"
}

function extractSubject(text: string, fileName: string): string {
  const firstLines = text.split("\n").slice(0, 10).join(" ")
  const patterns = [/CODE\s+(CIVIL|PÉNAL|COMMERCIAL|DOMANIAL|FONCIER)/i, /LOI\s+N°?\s*\d+.*?(?:DU|RELATIVE)/i]

  for (const pattern of patterns) {
    const match = firstLines.match(pattern)
    if (match) {
      return match[0]
    }
  }

  return fileName.replace(".pdf", "")
}

async function generateRecommendations(documentId: string) {
  try {
    console.log("🔍 Generating recommendations for document:", documentId)

    const { data: currentDoc } = await supabaseAdmin.from("documents").select("*").eq("id", documentId).single()
    if (!currentDoc) return

    const { data: otherDocs } = await supabaseAdmin.from("documents").select("*").neq("id", documentId)
    if (!otherDocs || otherDocs.length === 0) return

    const recommendations = otherDocs
      .map((doc) => {
        let score = 0
        const reasons = []

        if (doc.document_type === currentDoc.document_type) {
          score += 0.5
          reasons.push(`Même type: ${doc.document_type}`)
        }

        if (
          doc.subject &&
          currentDoc.subject &&
          doc.subject.toLowerCase().includes(currentDoc.subject.toLowerCase().split(" ")[0])
        ) {
          score += 0.3
          reasons.push("Sujet similaire")
        }

        if (doc.language === currentDoc.language) {
          score += 0.2
          reasons.push("Même langue")
        }

        return {
          document_id: documentId,
          recommended_document_id: doc.id,
          similarity_score: score,
          reason: reasons.join(", "),
        }
      })
      .filter((rec) => rec.similarity_score > 0.2)
      .sort((a, b) => b.similarity_score - a.similarity_score)
      .slice(0, 5)

    if (recommendations.length > 0) {
      await supabaseAdmin.from("recommendations").insert(recommendations)
    }

    console.log(`✅ Generated ${recommendations.length} recommendations`)
  } catch (error) {
    console.error("Error generating recommendations:", error)
  }
}
