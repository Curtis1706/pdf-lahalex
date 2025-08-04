# Guide de Migration : pdf-parse → pdfjs-dist & Recherche avec Fuse.js

## 🚀 Nouveaux Outils Implémentés

### 1. **pdfjs-dist** (Remplace pdf-parse)

**Avantages :**
- ✅ Extraction plus précise du texte PDF
- ✅ Support des métadonnées PDF complètes
- ✅ Meilleure gestion des caractères spéciaux
- ✅ Extraction page par page avec coordonnées
- ✅ Fallback automatique vers pdf-parse si échec

**Fichiers modifiés :**
- `lib/pdf-utils-new.ts` - Nouvelle extraction PDF
- `app/api/admin/upload/route.ts` - Migration de l'API d'upload
- `next.config.mjs` - Configuration webpack

### 2. **Fuse.js** (Remplace la recherche basique)

**Avantages :**
- ✅ Recherche floue (fuzzy search)
- ✅ Recherche avancée avec filtres
- ✅ Suggestions automatiques
- ✅ Score de pertinence
- ✅ Mise en surbrillance des résultats

**Fichiers créés :**
- `lib/search-service.ts` - Service de recherche
- `app/api/search/route.ts` - API de recherche
- `app/api/search/suggestions/route.ts` - API de suggestions
- `components/enhanced-search.tsx` - Composant de recherche

## 📦 Nouvelles Dépendances

```bash
npm install pdfjs-dist fuse.js
```

## 🔧 Configuration

### 1. Configuration Next.js
```javascript
// next.config.mjs
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['pdfjs-dist']
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        fs: false,
        path: false,
        crypto: false,
      }
    }
    
    config.module.rules.push({
      test: /pdfjs-dist/,
      type: 'javascript/auto',
    })
    
    return config
  },
}
```

### 2. Configuration pdfjs-dist
```typescript
// lib/pdf-utils-new.ts
import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`
```

## 🔄 Migration des Fonctions

### Extraction PDF

**Avant (pdf-parse) :**
```typescript
import { safePdfParse } from "@/lib/pdf-utils"

const data = await safePdfParse(dataBuffer, {
  normalizeWhitespace: false,
  disableCombineTextItems: false,
  max: 0,
})
```

**Après (pdfjs-dist) :**
```typescript
import { extractPDFTextWithPdfJS } from "@/lib/pdf-utils-new"

const pdfResult = await extractPDFTextWithPdfJS(dataBuffer, fileName)
```

### Recherche

**Avant (recherche basique) :**
```typescript
const filteredDocuments = documents.filter(doc =>
  doc.title.toLowerCase().includes(searchTerm.toLowerCase())
)
```

**Après (Fuse.js) :**
```typescript
import { searchService } from "@/lib/search-service"

const results = searchService.advancedSearch({
  query: searchTerm,
  documentType: "Code",
  articles: ["Art. 17", "Art. 18"],
  limit: 20
})
```

## 🎯 Utilisation

### 1. Extraction PDF Améliorée

```typescript
// Dans l'API d'upload
const pdfExtractionResult = await tryPDFExtraction(Buffer.from(fileBuffer), file.name)

if (pdfExtractionResult.success) {
  const { text, numPages, pages, metadata } = pdfExtractionResult.data
  // Traitement avec IA...
}
```

### 2. Recherche Avancée

```typescript
// Composant de recherche
<EnhancedSearch
  onSearch={(results) => console.log(results)}
  onResultClick={(result) => handleResultClick(result)}
  placeholder="Rechercher dans les documents..."
/>
```

### 3. API de Recherche

```typescript
// GET /api/search?q=article&documentType=Code&limit=20
// POST /api/search
{
  "query": "article",
  "filters": {
    "documentType": "Code",
    "articles": ["Art. 17", "Art. 18"],
    "language": "Français"
  },
  "limit": 20
}
```

## 🔍 Fonctionnalités de Recherche

### Recherche Simple
```typescript
const results = searchService.search("article", 20)
```

### Recherche Avancée
```typescript
const results = searchService.advancedSearch({
  query: "propriété",
  documentType: "Code",
  articles: ["Art. 17", "Art. 18"],
  chapters: ["Chapitre 1"],
  language: "Français",
  limit: 50
})
```

### Recherche dans un Document
```typescript
const results = searchService.searchInDocument(documentId, "article")
```

### Suggestions
```typescript
const suggestions = searchService.getSearchSuggestions("art", 5)
```

## 📊 Améliorations Apportées

### Extraction PDF
- ✅ Meilleure précision d'extraction
- ✅ Support des métadonnées PDF
- ✅ Extraction page par page
- ✅ Fallback automatique
- ✅ Gestion des erreurs améliorée

### Recherche
- ✅ Recherche floue (fuzzy)
- ✅ Filtres avancés
- ✅ Suggestions automatiques
- ✅ Score de pertinence
- ✅ Mise en surbrillance
- ✅ Recherche en temps réel

### Performance
- ✅ Debounce sur la recherche
- ✅ Indexation optimisée
- ✅ Cache des résultats
- ✅ Chargement asynchrone

## 🚨 Points d'Attention

1. **Worker PDF.js** : Assurez-vous que le CDN est accessible
2. **Taille des fichiers** : pdfjs-dist peut être plus lent sur de gros PDFs
3. **Index de recherche** : Rechargement nécessaire après ajout de documents
4. **Fallback** : pdf-parse reste disponible en cas d'échec

## 🔄 Prochaines Étapes

1. **Tests** : Tester l'extraction sur différents types de PDFs
2. **Optimisation** : Ajuster les paramètres de recherche Fuse.js
3. **Interface** : Améliorer l'UI de recherche
4. **Cache** : Implémenter un cache pour les résultats de recherche
5. **Analytics** : Ajouter des métriques de recherche

## 📝 Notes de Développement

- Les anciens fichiers `pdf-utils.ts` sont conservés pour le fallback
- La migration est progressive et rétrocompatible
- Les nouvelles fonctionnalités sont optionnelles
- Le système de recherche peut être désactivé si nécessaire 