import { safePdfParse } from './pdf-utils'

export interface PDFExtractionResult {
  text: string
  numPages: number
  method: string
  pages: Array<{
    pageNum: number
    text: string
    width: number
    height: number
  }>
}

export async function extractPDFTextWithFallback(fileBuffer: Buffer, fileName: string): Promise<PDFExtractionResult> {
  try {
    console.log(`📄 Début extraction PDF avec pdf-parse (fallback): ${fileName}`)
    
    const data = await safePdfParse(fileBuffer, {
      normalizeWhitespace: false,
      disableCombineTextItems: false,
      max: 0,
    })
    
    console.log(`✅ pdf-parse réussi: ${data.text.length} caractères, ${data.numpages} pages`)
    
    // Simuler les pages pour la compatibilité
    const pages = []
    const lines = data.text.split('\n')
    const linesPerPage = Math.ceil(lines.length / data.numpages)
    
    for (let i = 0; i < data.numpages; i++) {
      const startLine = i * linesPerPage
      const endLine = Math.min((i + 1) * linesPerPage, lines.length)
      const pageText = lines.slice(startLine, endLine).join('\n')
      
      pages.push({
        pageNum: i + 1,
        text: pageText,
        width: 595, // A4 width in points
        height: 842, // A4 height in points
      })
    }
    
    return {
      text: data.text,
      numPages: data.numpages,
      method: 'pdf-parse-fallback',
      pages
    }
    
  } catch (error) {
    console.error('❌ Erreur extraction PDF avec fallback:', error)
    throw new Error(`Échec extraction PDF: ${error instanceof Error ? error.message : 'Erreur inconnue'}`)
  }
}

// Fonction pour extraire les métadonnées PDF
export async function extractPDFMetadataFallback(fileBuffer: Buffer): Promise<any> {
  try {
    const data = await safePdfParse(fileBuffer, {
      normalizeWhitespace: false,
      disableCombineTextItems: false,
      max: 0,
    })
    
    return {
      title: data.info?.Title,
      author: data.info?.Author,
      subject: data.info?.Subject,
      creator: data.info?.Creator,
      producer: data.info?.Producer,
      creationDate: data.info?.CreationDate,
      modificationDate: data.info?.ModDate,
      numPages: data.numpages
    }
  } catch (error) {
    console.error('❌ Erreur extraction métadonnées PDF (fallback):', error)
    return {}
  }
} 