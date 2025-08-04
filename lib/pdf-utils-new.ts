import * as pdfjsLib from 'pdfjs-dist'

// Polyfills pour l'environnement Node.js
if (typeof window === 'undefined') {
  // Polyfill pour DOMMatrix
  global.DOMMatrix = class DOMMatrix {
    constructor() {
      this.a = 1
      this.b = 0
      this.c = 0
      this.d = 1
      this.e = 0
      this.f = 0
    }
  } as any

  // Polyfill pour DOMPoint
  global.DOMPoint = class DOMPoint {
    constructor(x = 0, y = 0) {
      this.x = x
      this.y = y
    }
  } as any

  // Polyfill pour DOMRect
  global.DOMRect = class DOMRect {
    constructor(x = 0, y = 0, width = 0, height = 0) {
      this.x = x
      this.y = y
      this.width = width
      this.height = height
    }
  } as any

  // Polyfill pour TextEncoder/TextDecoder
  if (!global.TextEncoder) {
    const { TextEncoder, TextDecoder } = require('util')
    global.TextEncoder = TextEncoder
    global.TextDecoder = TextDecoder
  }
}

// Configuration de pdfjs-dist
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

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

export async function extractPDFTextWithPdfJS(fileBuffer: Buffer, fileName: string): Promise<PDFExtractionResult> {
  try {
    console.log(`📄 Début extraction PDF avec pdfjs-dist: ${fileName}`)
    
    // Charger le document PDF
    const arrayBuffer = fileBuffer.buffer.slice(
      fileBuffer.byteOffset,
      fileBuffer.byteOffset + fileBuffer.byteLength
    )
    
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer })
    const pdfDocument = await loadingTask.promise
    
    console.log(`📊 PDF chargé: ${pdfDocument.numPages} pages`)
    
    const pages: Array<{ pageNum: number; text: string; width: number; height: number }> = []
    let fullText = ''
    
    // Extraire le texte de chaque page
    for (let pageNum = 1; pageNum <= pdfDocument.numPages; pageNum++) {
      const page = await pdfDocument.getPage(pageNum)
      const viewport = page.getViewport({ scale: 1.0 })
      
      // Extraire le contenu textuel
      const textContent = await page.getTextContent()
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
      
      pages.push({
        pageNum,
        text: pageText,
        width: viewport.width,
        height: viewport.height
      })
      
      fullText += pageText + '\n\n'
      
      console.log(`📄 Page ${pageNum}: ${pageText.length} caractères`)
    }
    
    console.log(`✅ Extraction PDF terminée: ${fullText.length} caractères totaux`)
    
    return {
      text: fullText,
      numPages: pdfDocument.numPages,
      method: 'pdfjs-dist',
      pages
    }
    
  } catch (error) {
    console.error('❌ Erreur extraction PDF avec pdfjs-dist:', error)
    throw new Error(`Échec extraction PDF: ${error instanceof Error ? error.message : 'Erreur inconnue'}`)
  }
}

// Fonction pour extraire les métadonnées PDF
export async function extractPDFMetadata(fileBuffer: Buffer): Promise<any> {
  try {
    const arrayBuffer = fileBuffer.buffer.slice(
      fileBuffer.byteOffset,
      fileBuffer.byteOffset + fileBuffer.byteLength
    )
    
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer })
    const pdfDocument = await loadingTask.promise
    
    const metadata = await pdfDocument.getMetadata()
    const info = await pdfDocument.getInfo()
    
    return {
      title: info.Title || metadata?.info?.Title,
      author: info.Author || metadata?.info?.Author,
      subject: info.Subject || metadata?.info?.Subject,
      creator: info.Creator || metadata?.info?.Creator,
      producer: info.Producer || metadata?.info?.Producer,
      creationDate: info.CreationDate || metadata?.info?.CreationDate,
      modificationDate: info.ModDate || metadata?.info?.ModDate,
      numPages: pdfDocument.numPages
    }
  } catch (error) {
    console.error('❌ Erreur extraction métadonnées PDF:', error)
    return {}
  }
} 