import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { 
  Search, 
  Filter, 
  Calendar, 
  FileText, 
  BookOpen,
  X,
  ChevronDown,
  ChevronRight
} from "lucide-react"

interface SearchFilters {
  keywords: string
  documentType: string
  dateFrom: string
  dateTo: string
  hasArticles: boolean
  hasChapters: boolean
  language: string
  minPages: number
  maxPages: number
}

interface AdvancedSearchProps {
  onSearch: (filters: SearchFilters) => void
  onReset: () => void
  isLoading?: boolean
}

export function AdvancedSearch({ onSearch, onReset, isLoading = false }: AdvancedSearchProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    keywords: "",
    documentType: "",
    dateFrom: "",
    dateTo: "",
    hasArticles: false,
    hasChapters: false,
    language: "",
    minPages: 0,
    maxPages: 0
  })

  const [showAdvanced, setShowAdvanced] = useState(false)

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const handleSearch = () => {
    onSearch(filters)
  }

  const handleReset = () => {
    setFilters({
      keywords: "",
      documentType: "",
      dateFrom: "",
      dateTo: "",
      hasArticles: false,
      hasChapters: false,
      language: "",
      minPages: 0,
      maxPages: 0
    })
    onReset()
  }

  const activeFiltersCount = Object.values(filters).filter(v => 
    v !== "" && v !== false && v !== 0
  ).length

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Recherche avancée
          </CardTitle>
          <div className="flex items-center gap-2">
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="text-xs">
                {activeFiltersCount} filtre(s)
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              {showAdvanced ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Recherche principale */}
        <div className="flex gap-2">
          <Input
            placeholder="Mots-clés, numéros d'articles, titres..."
            value={filters.keywords}
            onChange={(e) => handleFilterChange("keywords", e.target.value)}
            className="flex-1"
          />
          <Button onClick={handleSearch} disabled={isLoading}>
            <Search className="w-4 h-4 mr-2" />
            {isLoading ? "Recherche..." : "Rechercher"}
          </Button>
        </div>

        {/* Filtres avancés */}
        {showAdvanced && (
          <div className="space-y-4 pt-4 border-t">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Type de document */}
              <div>
                <label className="block text-sm font-medium mb-2">Type de document</label>
                <Select value={filters.documentType} onValueChange={(value) => handleFilterChange("documentType", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Tous les types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Tous les types</SelectItem>
                    <SelectItem value="Code">Code juridique</SelectItem>
                    <SelectItem value="Loi">Loi</SelectItem>
                    <SelectItem value="Décret">Décret</SelectItem>
                    <SelectItem value="Ordonnance">Ordonnance</SelectItem>
                    <SelectItem value="Règlement">Règlement</SelectItem>
                    <SelectItem value="Jurisprudence">Jurisprudence</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Langue */}
              <div>
                <label className="block text-sm font-medium mb-2">Langue</label>
                <Select value={filters.language} onValueChange={(value) => handleFilterChange("language", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Toutes les langues" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Toutes les langues</SelectItem>
                    <SelectItem value="Français">Français</SelectItem>
                    <SelectItem value="Anglais">Anglais</SelectItem>
                    <SelectItem value="Espagnol">Espagnol</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Période */}
            <div>
              <label className="block text-sm font-medium mb-2">Période</label>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => handleFilterChange("dateFrom", e.target.value)}
                  placeholder="Date de début"
                />
                <Input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => handleFilterChange("dateTo", e.target.value)}
                  placeholder="Date de fin"
                />
              </div>
            </div>

            {/* Nombre de pages */}
            <div>
              <label className="block text-sm font-medium mb-2">Nombre de pages</label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={filters.minPages || ""}
                  onChange={(e) => handleFilterChange("minPages", parseInt(e.target.value) || 0)}
                  className="w-1/2"
                />
                <Input
                  type="number"
                  placeholder="Max"
                  value={filters.maxPages || ""}
                  onChange={(e) => handleFilterChange("maxPages", parseInt(e.target.value) || 0)}
                  className="w-1/2"
                />
              </div>
            </div>

            {/* Structure du document */}
            <div>
              <label className="block text-sm font-medium mb-2">Structure du document</label>
              <div className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="hasArticles"
                    checked={filters.hasArticles}
                    onCheckedChange={(checked) => handleFilterChange("hasArticles", checked)}
                  />
                  <label htmlFor="hasArticles" className="text-sm">Contient des articles</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="hasChapters"
                    checked={filters.hasChapters}
                    onCheckedChange={(checked) => handleFilterChange("hasChapters", checked)}
                  />
                  <label htmlFor="hasChapters" className="text-sm">Contient des chapitres</label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-4 border-t">
          <Button variant="outline" onClick={handleReset} size="sm">
            <X className="w-4 h-4 mr-2" />
            Réinitialiser
          </Button>
          {activeFiltersCount > 0 && (
            <Button variant="outline" onClick={handleSearch} size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Appliquer les filtres
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
} 