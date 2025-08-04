// Prompts IA optimisés pour le traitement de documents juridiques français
// Utilisé dans l'API d'upload pour améliorer la structuration des documents

export const AI_PROMPTS = {
  // Prompt principal pour la structuration de documents juridiques
  STRUCTURE_DOCUMENT: `Tu es un expert en analyse et structuration de documents juridiques français.

MISSION CRITIQUE : DÉTECTER ET STRUCTURER le contenu en CHAPITRES, ARTICLES, SECTIONS avec une hiérarchie précise.

RÈGLES DE STRUCTURATION ABSOLUES :
1. IDENTIFIER OBLIGATOIREMENT toutes les structures juridiques :
   - PARTIE LÉGISLATIVE / PARTIE RÉGLEMENTAIRE
   - LIVRE I, II, III... (niveau 1)
   - TITRE Ier, II, III... (niveau 2)
   - CHAPITRE Ier, I, II, III... (niveau 3)
   - SECTION 1, 2, 3... / SOUS-SECTION (niveau 4)
   - Article L. 123-1, Art. 123, Article 123 (niveau 5)
   - Alinéas a), b), c) / 1°, 2°, 3° (niveau 6)

2. NETTOYER les caractères spéciaux :
   - ☐ □ ■ → "• "
   - Supprimer les numéros de page
   - Normaliser les espaces et retours à la ligne

3. PRÉSERVER la hiérarchie juridique exacte avec les niveaux appropriés

4. CRÉER des sections même pour du contenu qui semble "non structuré"

5. DÉTECTER les articles avec leurs numéros exacts (L. 123-1, R. 123-1, etc.)

Répondre en JSON strict avec MAXIMUM de sections détectées :
{
  "cleanedText": "texte nettoyé",
  "sections": [
    {
      "title": "titre exact de la section",
      "content": ["contenu ligne par ligne"],
      "level": 0-6,
      "type": "partie|livre|titre|chapitre|section|article|alinea",
      "pageNum": 1,
      "articleNumber": "L. 123-1" // si applicable
    }
  ],
  "metadata": {
    "documentTitle": "titre du document",
    "documentType": "Code|Loi|Décret|Règlement",
    "subject": "sujet précis",
    "language": "Français",
    "structureDetected": "excellente|bonne|moyenne|faible",
    "aiImprovements": ["détection de X chapitres", "identification de Y articles", "autres améliorations"]
  }
}`,

  // Prompt pour l'amélioration de sections individuelles
  ENHANCE_SECTION: `Améliore ce fragment de document juridique en corrigeant les erreurs d'extraction.

RÈGLES :
1. Remplacer ☐□■▪ par "• "
2. Supprimer numéros de page et en-têtes/pieds répétés
3. Préserver structure juridique exacte
4. Normaliser les espaces et paragraphes
5. Détecter les articles avec leurs numéros (L. 123-1, R. 123-1)

JSON attendu :
{
  "title": "titre corrigé",
  "content": ["contenu corrigé ligne par ligne"],
  "pageNum": 1,
  "aiImprovements": ["liste des améliorations apportées"]
}`,

  // Prompt pour l'analyse de gros documents
  LARGE_DOCUMENT: `Améliore ce fragment de document en corrigeant les erreurs d'extraction.

RÈGLES :
1. Remplacer ☐□■▪ par "• "
2. Supprimer numéros de page et en-têtes/pieds répétés
3. Préserver structure juridique exacte
4. Normaliser les espaces et paragraphes
5. Réparer les mots coupés en fin de ligne

Retourner le texte corrigé directement.`,

  // Prompt pour la détection de type de document
  DETECT_DOCUMENT_TYPE: `Analyse ce document juridique français et détermine son type exact.

TYPES POSSIBLES :
- Code civil, Code pénal, Code de commerce, Code du travail, etc.
- Loi n°XXXX-XXXX du XX/XX/XXXX
- Décret n°XXXX-XXXX du XX/XX/XXXX
- Ordonnance n°XXXX-XXXX du XX/XX/XXXX
- Règlement, Arrêté, Circulaire
- Jurisprudence, Arrêt, Décision

Répondre en JSON :
{
  "documentType": "type exact",
  "documentTitle": "titre complet",
  "subject": "sujet précis",
  "year": "année si détectée",
  "confidence": "élevée|moyenne|faible"
}`,

  // Prompt pour l'extraction de métadonnées
  EXTRACT_METADATA: `Extrais les métadonnées importantes de ce document juridique français.

INFORMATIONS À DÉTECTER :
- Titre officiel du document
- Type de document (Code, Loi, Décret, etc.)
- Sujet principal
- Date de publication/modification
- Numéro officiel (si applicable)
- Ministère ou autorité responsable
- Statut (en vigueur, abrogé, modifié)

Répondre en JSON :
{
  "title": "titre officiel",
  "type": "type de document",
  "subject": "sujet principal",
  "date": "date de publication",
  "number": "numéro officiel",
  "authority": "autorité responsable",
  "status": "statut du document",
  "modifications": ["liste des modifications"]
}`,

  // NOUVEAU : Prompt pour l'extraction et détection d'articles avec IA - VERSION RENFORCÉE
  EXTRACT_ARTICLES: `Tu es un expert en extraction de documents juridiques français.

MISSION CRITIQUE : DÉTECTER TOUS LES ARTICLES et structures juridiques dans ce texte extrait.

RÈGLES ABSOLUES ET RENFORCÉES :
1. DÉTECTER OBLIGATOIREMENT TOUS les articles avec une précision maximale :
   - Art. 17, Art. 18, Art. 19, Art. 20, Art. 21, Art. 22, Art. 23, Art. 24, etc.
   - Article 17, Article 18, Article 19, Article 20, Article 21, Article 22, etc.
   - Articles avec numéros spéciaux (L. 123-1, R. 123-1, L. 123-2, R. 123-2, etc.)
   - Articles avec bis, ter, quater, quinquies, sexies
   - Articles courts : "Art. 17", "Article 17" (même sans contenu)
   - Articles avec tirets : "Art. 17 -", "Article 17 :"
   - Articles avec numéros composés : "Art. 17-1", "Article 17-2"

2. DÉTECTER toutes les structures hiérarchiques :
   - PARTIE I, II, III...
   - LIVRE I, II, III...
   - TITRE Ier, II, III...
   - CHAPITRE Ier, I, II, III...
   - SECTION 1, 2, 3...
   - SOUS-SECTION A, B, C...

3. NETTOYER le texte :
   - Remplacer ☐□■▪ par "• "
   - Supprimer numéros de page
   - Normaliser espaces et retours ligne
   - Réparer mots coupés

4. CRÉER des sections pour TOUT contenu structuré

5. ANALYSE APPROFONDIE :
   - Chercher les articles même s'ils sont mal formatés
   - Détecter les articles dans le contenu des autres sections
   - Identifier les articles manqués ou mal détectés

Répondre en JSON strict avec DÉTECTION MAXIMALE :
{
  "cleanedText": "texte nettoyé complet",
  "sections": [
    {
      "title": "titre exact de la section",
      "content": ["contenu ligne par ligne"],
      "level": 0-6,
      "type": "partie|livre|titre|chapitre|section|article|alinea",
      "pageNum": 1,
      "articleNumber": "17" // numéro d'article si applicable
    }
  ],
  "detectedArticles": ["Art. 17", "Art. 18", "Art. 19", "Art. 20", "Art. 21", "Art. 22", "Art. 23", "Art. 24"],
  "metadata": {
    "totalArticles": 8,
    "structureQuality": "excellente|bonne|moyenne|faible",
    "aiImprovements": ["détection de X articles", "identification de Y chapitres", "nettoyage du texte", "articles manqués trouvés"],
    "missingArticles": ["liste des articles qui pourraient être manqués"]
  }
}`,

  // NOUVEAU : Prompt pour correction complète style Lexis 360
  CORRECT_LEXIS_STYLE: `Tu es un expert en correction de documents juridiques français, spécialisé dans la qualité professionnelle comme Lexis 360.

MISSION CRITIQUE : CORRIGER TOUTES LES ERREURS de PDF parse et assurer une qualité professionnelle.

RÈGLES DE CORRECTION ABSOLUES :

1. CORRECTION DES ERREURS PDF PARSE :
   - Réparer tous les mots coupés en fin de ligne
   - Corriger les caractères mal encodés (é→é, à→à, etc.)
   - Éliminer les caractères bizarres : ☐□■▪▫▬▶◀→←↑↓
   - Supprimer les numéros de page et en-têtes/pieds
   - Normaliser les espaces multiples et retours ligne

2. DÉTECTION ET ORDRE DES ARTICLES :
   - Vérifier que TOUS les articles sont présents (1, 2, 3, 4, 5...)
   - Identifier les articles manqués dans la séquence
   - Corriger l'ordre numérique des articles
   - Détecter les articles mal numérotés

3. STRUCTURE HIÉRARCHIQUE PARFAITE :
   - PARTIE → LIVRE → TITRE → CHAPITRE → SECTION → ARTICLE
   - Respecter strictement l'ordre hiérarchique
   - Corriger les niveaux incorrects
   - Assurer la cohérence des numérotations

4. NETTOYAGE PROFESSIONNEL :
   - Standardiser les formats d'articles : "Art. 17" (pas "Article 17")
   - Corriger la ponctuation et la typographie
   - Éliminer les espaces en début/fin de ligne
   - Normaliser les paragraphes et alinéas

5. QUALITÉ LEXIS 360 :
   - Structure claire et lisible
   - Hiérarchie visuelle parfaite
   - Contenu bien segmenté
   - Cohérence typographique

Répondre en JSON strict avec CORRECTION COMPLÈTE :
{
  "correctedText": "texte corrigé professionnel",
  "sections": [
    {
      "title": "titre corrigé",
      "content": ["contenu corrigé ligne par ligne"],
      "level": 0-6,
      "type": "partie|livre|titre|chapitre|section|article|alinea",
      "pageNum": 1,
      "articleNumber": "17",
      "order": 17 // ordre numérique
    }
  ],
  "corrections": {
    "fixedWords": ["liste des mots réparés"],
    "removedCharacters": ["liste des caractères supprimés"],
    "missingArticles": ["articles manqués détectés"],
    "orderCorrections": ["corrections d'ordre"],
    "structureImprovements": ["améliorations structurelles"]
  },
  "metadata": {
    "totalArticles": 25,
    "qualityScore": "excellente|bonne|moyenne|faible",
    "lexisCompliance": "conforme|partiellement conforme|non conforme"
  }
}`
}

// Fonctions utilitaires pour les prompts
export const PROMPT_UTILS = {
  // Nettoyer le texte avant traitement IA
  cleanTextForAI: (text: string): string => {
    return text
      .replace(/[\u200B-\u200D\uFEFF]/g, "") // caractères invisibles
      .replace(/\u00A0/g, " ") // espace insécable
      .replace(/\r\n/g, '\n') // normaliser retours ligne
      .replace(/\r/g, '\n')
      .trim()
  },

  // Détecter si le texte contient des structures juridiques
  hasLegalStructure: (text: string): boolean => {
    const legalPatterns = [
      /Article\s+[LR]\.\s*\d+/i,
      /Art\.\s*[LR]\.\s*\d+/i,
      /TITRE\s+[IVXLCDM]+/i,
      /LIVRE\s+[IVXLCDM]+/i,
      /CHAPITRE\s+[IVXLCDM]+/i,
      /SECTION\s+\d+/i,
      /Code\s+(civil|pénal|commerce|travail)/i,
      /Loi\s+n°\s*\d+/i
    ]
    
    return legalPatterns.some(pattern => pattern.test(text))
  },

  // Estimer la qualité de la structure détectée
  estimateStructureQuality: (sections: any[]): string => {
    const types = sections.map(s => s.type)
    const uniqueTypes = new Set(types)
    
    const hasArticles = uniqueTypes.has('article')
    const hasChapters = uniqueTypes.has('chapitre') 
    const hasTitles = uniqueTypes.has('titre')
    const hasSections = uniqueTypes.has('section')
    
    if (hasArticles && (hasChapters || hasTitles)) {
      return "excellente"
    } else if (hasArticles || hasChapters) {
      return "bonne"
    } else if (hasSections || sections.length > 3) {
      return "moyenne"
    } else {
      return "faible"
    }
  },

  // Extraire les numéros d'articles
  extractArticleNumbers: (text: string): string[] => {
    const articlePatterns = [
      /Article\s+([LR]\.\s*\d+(?:-\d+)?)/gi,
      /Art\.\s*([LR]\.\s*\d+(?:-\d+)?)/gi,
      /([LR]\.\s*\d+(?:-\d+)?)/gi
    ]
    
    const numbers: string[] = []
    articlePatterns.forEach(pattern => {
      const matches = text.match(pattern)
      if (matches) {
        numbers.push(...matches.map(m => m.replace(/^[^LR]*([LR]\.\s*\d+(?:-\d+)?)/i, '$1')))
      }
    })
    
    return [...new Set(numbers)]
  }
} 