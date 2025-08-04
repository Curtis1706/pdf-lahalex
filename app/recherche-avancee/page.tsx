"use client"

import { LexisHeader } from "@/components/lexis-header"
import { LexisBreadcrumb } from "@/components/lexis-breadcrumb"
import { AdvancedSearch } from "@/components/advanced-search"
import { useState } from "react"
import { Search, FileText, Calendar, BookOpen } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function AdvancedSearchPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)

  const breadcrumbItems = [{ label: "Accueil" }, { label: "Recherche avancée" }]

  const handleSearch = (filters: any) => {
    setIsSearching(true)
    // Simuler une recherche
    setTimeout(() => {
      setSearchResults([
        {
          id: "1",
          title: "Code de commerce",
          type: "Code",
          date: "2023-01-01",
          pages: 45,
          hasArticles: true,
          hasChapters: true
        },
        {
          id: "2", 
          title: "Loi n°2023-1234 du 15 décembre 2023",
          type: "Loi",
          date: "2023-12-15",
          pages: 12,
          hasArticles: true,
          hasChapters: false
        }
      ])
      setIsSearching(false)
    }, 1000)
  }

  const handleReset = () => {
    setSearchResults([])
  }

  return (
    <div className="h-screen flex flex-col">
      <LexisHeader searchValue={searchTerm} onSearchChange={setSearchTerm} />
      <LexisBreadcrumb items={breadcrumbItems} />

      <div className="flex-1 overflow-y-auto bg-background">
        <div className="max-w-6xl mx-auto p-4 sm:p-6">
          <div className="mb-8 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-primary mb-2">Recherche Avancée</h1>
            <p className="text-muted-foreground">Affinez vos recherches avec des critères spécifiques</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Filtres de recherche */}
            <div className="lg:col-span-1">
              <AdvancedSearch 
                onSearch={handleSearch}
                onReset={handleReset}
                isLoading={isSearching}
              />
            </div>

            {/* Résultats de recherche */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Résultats de recherche</span>
                    {searchResults.length > 0 && (
                      <Badge variant="secondary">
                        {searchResults.length} document(s)
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isSearching ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                      <p className="text-muted-foreground">Recherche en cours...</p>
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div className="space-y-4">
                      {searchResults.map((result) => (
                        <Card key={result.id} className="hover:shadow-md transition-shadow cursor-pointer">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <FileText className="w-4 h-4 text-muted-foreground" />
                                  <Badge variant="outline" className="text-xs">
                                    {result.type}
                                  </Badge>
                                </div>
                                <h3 className="font-medium text-primary mb-2">{result.title}</h3>
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    {result.date}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <BookOpen className="w-4 h-4" />
                                    {result.pages} pages
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-1">
                                {result.hasArticles && (
                                  <Badge variant="secondary" className="text-xs">Articles</Badge>
                                )}
                                {result.hasChapters && (
                                  <Badge variant="secondary" className="text-xs">Chapitres</Badge>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">
                        Utilisez les filtres ci-contre pour lancer une recherche
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
