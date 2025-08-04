import { exec } from 'child_process'
import { promisify } from 'util'
import fs from 'fs/promises'
import path from 'path'
import mammoth from 'mammoth'

const execAsync = promisify(exec)

// Utilitaire pour charger pdf-parse de manière sécurisée
export async function loadPdfParse() {
  try {
    // Essayer l'import ES6 d'abord
    const pdfParse = await import("pdf-parse") as any
    return pdfParse.default || pdfParse
  } catch (error) {
    console.log("ES6 import failed, trying CommonJS...")
    try {
      // Fallback vers require avec gestion d'erreur
      const pdfParse = require("pdf-parse")
      
      // Vérifier que le module est valide
      if (typeof pdfParse !== 'function') {
        throw new Error("pdf-parse module is not a function")
      }
      
      return pdfParse
    } catch (requireError) {
      console.error("Both import methods failed:", { error, requireError })
      
      // Essayer une approche alternative
      try {
        const { default: pdfParse } = await import("pdf-parse")
        return pdfParse
      } catch (finalError) {
        throw new Error(`Cannot load pdf-parse module: ${finalError}`)
      }
    }
  }
}

// Fonction pour traiter un PDF de manière sécurisée
export async function safePdfParse(buffer: Buffer, options = {}) {
  const pdf = await loadPdfParse()

  const defaultOptions = {
    normalizeWhitespace: false,
    disableCombineTextItems: false,
    max: 0, // No limit
    ...options,
  }

  return await pdf(buffer, defaultOptions)
}

// Fonction pour nettoyer un PDF avec ocrmypdf
export async function cleanPdfWithOCR(inputBuffer: Buffer): Promise<Buffer> {
  const tempDir = path.join(process.cwd(), 'temp')
  const inputPath = path.join(tempDir, `input-${Date.now()}.pdf`)
  const outputPath = path.join(tempDir, `output-${Date.now()}.pdf`)

  try {
    // Créer le dossier temp s'il n'existe pas
    await fs.mkdir(tempDir, { recursive: true })
    
    // Écrire le buffer en fichier temporaire
    await fs.writeFile(inputPath, inputBuffer)
    
    // Exécuter ocrmypdf avec nettoyage et redressement
    const command = `ocrmypdf --clean --deskew --optimize 1 --output-type pdf "${inputPath}" "${outputPath}"`
    
    console.log('🔧 Nettoyage PDF avec ocrmypdf...')
    await execAsync(command)
    
    // Lire le fichier nettoyé
    const cleanedBuffer = await fs.readFile(outputPath)
    
    // Nettoyer les fichiers temporaires
    await fs.unlink(inputPath).catch(() => {})
    await fs.unlink(outputPath).catch(() => {})
    
    console.log('✅ PDF nettoyé avec ocrmypdf')
    return cleanedBuffer
    
  } catch (error) {
    console.warn('⚠️ ocrmypdf non disponible, utilisation du PDF original:', error)
    
    // Nettoyer les fichiers temporaires en cas d'erreur
    await fs.unlink(inputPath).catch(() => {})
    await fs.unlink(outputPath).catch(() => {})
    
    return inputBuffer
  }
}

// Fonction pour traiter un PDF de manière sécurisée avec nettoyage OCR optionnel
export async function safePdfParseWithOCR(buffer: Buffer, options = {}, useOCR = false) {
  let processedBuffer = buffer
  
  if (useOCR) {
    processedBuffer = await cleanPdfWithOCR(buffer)
  }
  
  return await safePdfParse(processedBuffer, options)
}

// Fonction pour extraire le texte avec pdftotext (Poppler)
export async function extractTextWithPoppler(inputBuffer: Buffer): Promise<string> {
  const tempDir = path.join(process.cwd(), 'temp')
  const inputPath = path.join(tempDir, `input-${Date.now()}.pdf`)
  const outputPath = path.join(tempDir, `output-${Date.now()}.txt`)

  try {
    await fs.mkdir(tempDir, { recursive: true })
    await fs.writeFile(inputPath, inputBuffer)
    
    // Utiliser pdftotext avec préservation de la mise en page
    const command = `pdftotext -layout "${inputPath}" "${outputPath}"`
    
    console.log('📄 Extraction avec pdftotext (Poppler)...')
    await execAsync(command)
    
    const extractedText = await fs.readFile(outputPath, 'utf-8')
    
    // Nettoyer les fichiers temporaires
    await fs.unlink(inputPath).catch(() => {})
    await fs.unlink(outputPath).catch(() => {})
    
    console.log('✅ Texte extrait avec pdftotext')
    return extractedText
    
  } catch (error) {
    console.warn('⚠️ pdftotext non disponible:', error)
    
    await fs.unlink(inputPath).catch(() => {})
    await fs.unlink(outputPath).catch(() => {})
    
    throw error
  }
}

// Fonction hybride : essayer pdftotext puis fallback vers pdf-parse
export async function hybridPdfExtraction(buffer: Buffer): Promise<{ text: string, method: string, numpages?: number }> {
  try {
    // Essayer pdftotext d'abord
    const text = await extractTextWithPoppler(buffer)
    
    // Estimer le nombre de pages (approximatif)
    const pageBreaks = (text.match(/\f/g) || []).length
    const estimatedPages = pageBreaks > 0 ? pageBreaks + 1 : Math.ceil(text.length / 3000)
    
    return {
      text,
      method: 'pdftotext-poppler',
      numpages: estimatedPages
    }
  } catch (popplerError) {
    console.log('🔄 Fallback vers pdf-parse...')
    
    try {
      const pdfData = await safePdfParse(buffer)
      return {
        text: pdfData.text,
        method: 'pdf-parse-fallback',
        numpages: pdfData.numpages
      }
    } catch (pdfParseError) {
      throw new Error(`Both extraction methods failed: ${popplerError}, ${pdfParseError}`)
    }
  }
}

// Fonction pour extraire le texte des fichiers Word
export async function extractWordText(buffer: Buffer): Promise<{ text: string, method: string }> {
  try {
    console.log('📄 Tentative d\'extraction Word avec mammoth...')
    const result = await mammoth.extractRawText({ buffer })
    
    if (!result.value || result.value.trim().length === 0) {
      throw new Error('Le document Word semble vide ou illisible')
    }
    
    console.log(`✅ Extraction Word réussie: ${result.value.length} caractères`)
    
    return {
      text: result.value,
      method: 'mammoth-word'
    }
  } catch (error) {
    console.error('❌ Erreur extraction Word:', error)
    throw new Error(`Word extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

// Fonction universelle pour extraire le texte selon le type de fichier
export async function extractDocumentText(buffer: Buffer, filename: string) {
  const extension = filename.toLowerCase().split('.').pop()
  
  switch (extension) {
    case 'docx':
    case 'doc':
      return await extractWordText(buffer)
    
    case 'pdf':
      return await hybridPdfExtraction(buffer)
    
    default:
      throw new Error(`Unsupported file type: ${extension}`)
  }
}


