"use client"

import { useState, useEffect, useCallback } from "react"
import { Search, Filter, X, BookOpen, FileText, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

interface SearchResult {
  item: {
    id: string
    title: string
    content: string
    section?: string
    pageNum?: number
    documentId?: string
    type: string
    sectionType?: string
  }
  refIndex: number
  score: number
  matches?: Array<{
    indices: number[][]
    key: string
    value: string
  }>
}

interface SearchFilters {
  documentType?: string
  language?: string
  articles?: string[]
  chapters?: string[]
  dateRange?: { start: Date; end: Date }
}

interface EnhancedSearchProps {
  onSearch?: (results: SearchResult[]) => void
  onResultClick?: (result: SearchResult) => void
  placeholder?: string
  className?: string
}

export function EnhancedSearch({ 
  onSearch, 
  onResultClick, 
  placeholder = "Rechercher dans les documents...",
  className = "" 
}: EnhancedSearchProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<SearchFilters>({})
  const [suggestions, setSuggestions] = useState<string[]>([])

  // Recherche avec debounce
  const debouncedSearch = useCallback(
    debounce(async (searchQuery: string, searchFilters: SearchFilters) => {
      if (!searchQuery.trim()) {
        setResults([])
        return
      }

      setIsSearching(true)
      try {
        const response = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: searchQuery,
            filters: searchFilters,
            limit: 50
          })
        })

        if (response.ok) {
          const data = await response.json()
          setResults(data.results || [])
          if (onSearch) {
            onSearch(data.results || [])
          }
        }
      } catch (error) {
        console.error("❌ Erreur recherche:", error)
      } finally {
        setIsSearching(false)
      }
    }, 300),
    [onSearch]
  )

  useEffect(() => {
    debouncedSearch(query, filters)
  }, [query, filters, debouncedSearch])

  // Obtenir les suggestions
  useEffect(() => {
    if (query.length > 2) {
      fetchSuggestions(query)
    } else {
      setSuggestions([])
    }
  }, [query])

  const fetchSuggestions = async (searchQuery: string) => {
    try {
      const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(searchQuery)}`)
      if (response.ok) {
        const data = await response.json()
        setSuggestions(data.suggestions || [])
      }
    } catch (error) {
      console.error("❌ Erreur suggestions:", error)
    }
  }

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const clearFilters = () => {
    setFilters({})
  }

  const highlightText = (text: string, query: string) => {
    if (!query) return text
    
    const regex = new RegExp(`(${query})`, "gi")
    const parts = text.split(regex)
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-200 px-1 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    )
  }

  const getResultIcon = (type: string) => {
    switch (type) {
      case "document":
        return <FileText className="h-4 w-4" />
      case "section":
        return <BookOpen className="h-4 w-4" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  const getResultTypeLabel = (type: string, sectionType?: string) => {
    if (type === "section" && sectionType) {
      return sectionType.charAt(0).toUpperCase() + sectionType.slice(1)
    }
    return type === "document" ? "Document" : "Section"
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Barre de recherche */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="pl-10 pr-20"
        />
        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="h-8 w-8 p-0"
          >
            <Filter className="h-4 w-4" />
          </Button>
          {isSearching && (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600" />
          )}
        </div>
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && query && (
        <div className="flex flex-wrap gap-2">
          {suggestions.map((suggestion, index) => (
            <Badge
              key={index}
              variant="secondary"
              className="cursor-pointer hover:bg-blue-100"
              onClick={() => setQuery(suggestion)}
            >
              {suggestion}
            </Badge>
          ))}
        </div>
      )}

      {/* Filtres */}
      <Collapsible open={showFilters}>
        <CollapsibleContent>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Filtres de recherche</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-6 px-2"
                >
                  <X className="h-3 w-3 mr-1" />
                  Effacer
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type de document</Label>
                  <Select
                    value={filters.documentType || ""}
                    onValueChange={(value) => handleFilterChange("documentType", value || undefined)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Tous les types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Tous les types</SelectItem>
                      <SelectItem value="Code">Code</SelectItem>
                      <SelectItem value="Loi">Loi</SelectItem>
                      <SelectItem value="Décret">Décret</SelectItem>
                      <SelectItem value="Ordonnance">Ordonnance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Langue</Label>
                  <Select
                    value={filters.language || ""}
                    onValueChange={(value) => handleFilterChange("language", value || undefined)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Toutes les langues" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Toutes les langues</SelectItem>
                      <SelectItem value="Français">Français</SelectItem>
                      <SelectItem value="Anglais">Anglais</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Articles spécifiques</Label>
                <Input
                  placeholder="Art. 17, Art. 18, Art. 19..."
                  value={filters.articles?.join(", ") || ""}
                  onChange={(e) => {
                    const articles = e.target.value.split(",").map(a => a.trim()).filter(a => a)
                    handleFilterChange("articles", articles.length > 0 ? articles : undefined)
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label>Chapitres spécifiques</Label>
                <Input
                  placeholder="Chapitre 1, Chapitre 2..."
                  value={filters.chapters?.join(", ") || ""}
                  onChange={(e) => {
                    const chapters = e.target.value.split(",").map(c => c.trim()).filter(c => c)
                    handleFilterChange("chapters", chapters.length > 0 ? chapters : undefined)
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </CollapsibleContent>
      </Collapsible>

      {/* Résultats */}
      {results.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-700">
              {results.length} résultat{results.length > 1 ? "s" : ""}
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setResults([])}
              className="h-6 px-2"
            >
              <X className="h-3 w-3 mr-1" />
              Effacer
            </Button>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {results.map((result, index) => (
              <Card
                key={result.item.id}
                className="cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => onResultClick?.(result)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 mt-1">
                      {getResultIcon(result.item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {highlightText(result.item.title, query)}
                        </h4>
                        <Badge variant="outline" className="text-xs">
                          {getResultTypeLabel(result.item.type, result.item.sectionType)}
                        </Badge>
                        {result.item.pageNum && (
                          <Badge variant="secondary" className="text-xs">
                            Page {result.item.pageNum}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {highlightText(result.item.content.substring(0, 200), query)}
                        {result.item.content.length > 200 && "..."}
                      </p>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className="text-xs text-gray-500">
                          Score: {(1 - result.score).toFixed(2)}
                        </span>
                        {result.item.section && (
                          <span className="text-xs text-gray-500">
                            Section: {result.item.section}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Aucun résultat */}
      {query && results.length === 0 && !isSearching && (
        <div className="text-center py-8">
          <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Aucun résultat trouvé
          </h3>
          <p className="text-gray-500">
            Essayez de modifier vos termes de recherche ou vos filtres.
          </p>
        </div>
      )}
    </div>
  )
}

// Fonction utilitaire pour debounce
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
} 