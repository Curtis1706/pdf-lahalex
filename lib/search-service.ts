import Fuse from 'fuse.js'

export interface SearchResult {
  item: {
    id: string
    title: string
    content: string
    section?: string
    pageNum?: number
    documentId?: string
  }
  refIndex: number
  score: number
  matches?: Array<{
    indices: number[][]
    key: string
    value: string
  }>
}

export interface SearchOptions {
  keys: string[]
  threshold?: number
  distance?: number
  minMatchCharLength?: number
  findAllMatches?: boolean
  location?: number
  ignoreLocation?: boolean
  ignoreFieldNorm?: boolean
}

export class DocumentSearchService {
  private fuse: Fuse<any> | null = null
  private documents: any[] = []
  private sections: any[] = []

  constructor() {
    this.initializeFuse()
  }

  private initializeFuse() {
    const options: SearchOptions = {
      keys: [
        { name: 'title', weight: 0.4 },
        { name: 'content', weight: 0.6 },
        { name: 'section', weight: 0.3 }
      ],
      threshold: 0.3, // Plus bas = plus strict
      distance: 100, // Distance entre les mots
      minMatchCharLength: 2,
      findAllMatches: true,
      ignoreLocation: false,
      ignoreFieldNorm: false
    }

    this.fuse = new Fuse([], options)
  }

  // Indexer les documents et sections
  public indexDocuments(documents: any[], sections: any[]) {
    this.documents = documents
    this.sections = sections

    // Préparer les données pour la recherche
    const searchableData = this.prepareSearchableData()
    
    if (this.fuse) {
      this.fuse.setCollection(searchableData)
    }

    console.log(`🔍 Index de recherche créé: ${searchableData.length} éléments`)
  }

  private prepareSearchableData() {
    const searchableData: any[] = []

    // Ajouter les documents
    this.documents.forEach(doc => {
      searchableData.push({
        id: `doc-${doc.id}`,
        title: doc.title || '',
        content: doc.subject || '',
        type: 'document',
        documentId: doc.id,
        pageNum: 1
      })
    })

    // Ajouter les sections avec leur contenu
    this.sections.forEach(section => {
      const content = Array.isArray(section.content) 
        ? section.content.join(' ') 
        : section.content || ''

      searchableData.push({
        id: `section-${section.id}`,
        title: section.title || '',
        content: content,
        section: section.title || '',
        type: 'section',
        documentId: section.document_id,
        pageNum: section.page_num || 1,
        level: section.level,
        sectionType: section.type
      })
    })

    return searchableData
  }

  // Recherche simple
  public search(query: string, limit: number = 20): SearchResult[] {
    if (!this.fuse || !query.trim()) {
      return []
    }

    try {
      const results = this.fuse.search(query, { limit })
      return results as SearchResult[]
    } catch (error) {
      console.error('❌ Erreur recherche Fuse.js:', error)
      return []
    }
  }

  // Recherche avancée avec filtres
  public advancedSearch(params: {
    query: string
    documentType?: string
    dateRange?: { start: Date; end: Date }
    articles?: string[]
    chapters?: string[]
    language?: string
    limit?: number
  }): SearchResult[] {
    if (!this.fuse || !params.query.trim()) {
      return []
    }

    try {
      // Recherche de base
      let results = this.fuse.search(params.query, { 
        limit: params.limit || 50 
      }) as SearchResult[]

      // Appliquer les filtres
      if (params.documentType) {
        results = results.filter(result => 
          result.item.type === 'document' && 
          result.item.content.toLowerCase().includes(params.documentType!.toLowerCase())
        )
      }

      if (params.articles && params.articles.length > 0) {
        results = results.filter(result => {
          const content = result.item.content.toLowerCase()
          return params.articles!.some(article => 
            content.includes(article.toLowerCase())
          )
        })
      }

      if (params.chapters && params.chapters.length > 0) {
        results = results.filter(result => {
          const title = result.item.title.toLowerCase()
          return params.chapters!.some(chapter => 
            title.includes(chapter.toLowerCase())
          )
        })
      }

      if (params.language) {
        results = results.filter(result => {
          const content = result.item.content.toLowerCase()
          const title = result.item.title.toLowerCase()
          const searchText = content + ' ' + title
          return searchText.includes(params.language!.toLowerCase())
        })
      }

      return results
    } catch (error) {
      console.error('❌ Erreur recherche avancée:', error)
      return []
    }
  }

  // Recherche dans un document spécifique
  public searchInDocument(documentId: string, query: string): SearchResult[] {
    if (!this.fuse || !query.trim()) {
      return []
    }

    try {
      const results = this.fuse.search(query) as SearchResult[]
      return results.filter(result => result.item.documentId === documentId)
    } catch (error) {
      console.error('❌ Erreur recherche dans document:', error)
      return []
    }
  }

  // Recherche par type de section
  public searchBySectionType(sectionType: string, query: string): SearchResult[] {
    if (!this.fuse || !query.trim()) {
      return []
    }

    try {
      const results = this.fuse.search(query) as SearchResult[]
      return results.filter(result => 
        result.item.sectionType === sectionType
      )
    } catch (error) {
      console.error('❌ Erreur recherche par type de section:', error)
      return []
    }
  }

  // Obtenir les suggestions de recherche
  public getSearchSuggestions(query: string, limit: number = 5): string[] {
    if (!this.fuse || !query.trim()) {
      return []
    }

    try {
      const results = this.fuse.search(query, { limit }) as SearchResult[]
      const suggestions = new Set<string>()

      results.forEach(result => {
        // Extraire les mots pertinents des résultats
        const words = result.item.title.split(' ').concat(result.item.content.split(' '))
        words.forEach(word => {
          if (word.toLowerCase().includes(query.toLowerCase()) && word.length > 2) {
            suggestions.add(word)
          }
        })
      })

      return Array.from(suggestions).slice(0, limit)
    } catch (error) {
      console.error('❌ Erreur suggestions de recherche:', error)
      return []
    }
  }

  // Mettre à jour l'index avec de nouveaux documents
  public updateIndex(newDocuments: any[], newSections: any[]) {
    this.documents = [...this.documents, ...newDocuments]
    this.sections = [...this.sections, ...newSections]
    
    const searchableData = this.prepareSearchableData()
    if (this.fuse) {
      this.fuse.setCollection(searchableData)
    }

    console.log(`🔄 Index mis à jour: ${searchableData.length} éléments`)
  }

  // Vider l'index
  public clearIndex() {
    this.documents = []
    this.sections = []
    
    if (this.fuse) {
      this.fuse.setCollection([])
    }

    console.log('🗑️ Index de recherche vidé')
  }
}

// Instance singleton du service de recherche
export const searchService = new DocumentSearchService() 