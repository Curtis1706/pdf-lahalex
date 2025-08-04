"use client"

import { LexisHeader } from "@/components/lexis-header"
import { LexisBreadcrumb } from "@/components/lexis-breadcrumb"
import { useState, useEffect } from "react"
import { History, Search, Calendar, FileText, Clock, Eye, Download, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface HistoriqueItem {
  id: string
  document: {
    id: string
    title: string
    subject: string
    document_type: string
  }
  action: string
  duration_seconds: number
  search_query?: string
  created_at: string
}

export default function HistoriquePage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [historique, setHistorique] = useState<HistoriqueItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHistorique()
  }, [])

  const loadHistorique = async () => {
    try {
      const response = await fetch("/api/historique")
      const data = await response.json()

      if (data.success) {
        setHistorique(data.historique)
      }
    } catch (error) {
      console.error("Error loading historique:", error)
    } finally {
      setLoading(false)
    }
  }

  const addToHistory = async (documentId: string, action: string, duration?: number, searchQuery?: string) => {
    try {
      await fetch("/api/historique", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document_id: documentId,
          action,
          duration_seconds: duration || 0,
          search_query: searchQuery,
        }),
      })
    } catch (error) {
      console.error("Error adding to history:", error)
    }
  }

  const clearHistory = async () => {
    if (!confirm("Êtes-vous sûr de vouloir effacer tout l'historique ?")) return

    try {
      // Note: You would need to implement a DELETE endpoint for clearing history
      console.log("Clear history functionality would be implemented here")
    } catch (error) {
      console.error("Error clearing history:", error)
    }
  }

  const filteredHistorique = historique.filter(
    (item) =>
      item.document.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.document.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.action.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const breadcrumbItems = [{ label: "Accueil" }, { label: "Historique" }]

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString("fr-FR"),
      time: date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
    }
  }

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`
  }

  const getActionIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case "consultation":
        return <Eye className="w-4 h-4" />
      case "recherche":
        return <Search className="w-4 h-4" />
      case "telechargement":
        return <Download className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case "consultation":
        return "text-blue-600 bg-blue-50"
      case "recherche":
        return "text-green-600 bg-green-50"
      case "telechargement":
        return "text-purple-600 bg-purple-50"
      default:
        return "text-gray-600 bg-gray-50"
    }
  }

  if (loading) {
    return (
      <div className="h-screen flex flex-col">
        <LexisHeader searchValue={searchTerm} onSearchChange={setSearchTerm} />
        <LexisBreadcrumb items={breadcrumbItems} />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col">
      <LexisHeader searchValue={searchTerm} onSearchChange={setSearchTerm} />
      <LexisBreadcrumb items={breadcrumbItems} />

      <div className="flex-1 overflow-y-auto bg-background">
        <div className="max-w-4xl mx-auto p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-primary mb-2">Historique</h1>
              <p className="text-muted-foreground">Retrouvez vos dernières consultations et recherches</p>
            </div>

            {historique.length > 0 && (
              <Button
                variant="outline"
                onClick={clearHistory}
                className="border-red-200 text-red-600 hover:bg-red-50 bg-transparent"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Effacer l'historique
              </Button>
            )}
          </div>

          <div className="mb-6">
            <div className="relative max-w-md lexis-search-bar">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Rechercher dans l'historique..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-0 focus:ring-0"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredHistorique.map((item) => {
              const { date, time } = formatDate(item.created_at)
              return (
                <Card key={item.id} className="hover:shadow-md transition-shadow cursor-pointer border-border">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getActionColor(item.action)}`}
                          >
                            {getActionIcon(item.action)}
                            <span className="ml-1 capitalize">{item.action}</span>
                          </span>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <Calendar className="w-3 h-3 mr-1" />
                            {date} à {time}
                          </div>
                        </div>
                        <h3 className="font-medium text-primary mb-1 lexis-link">
                          {item.document.subject || item.document.title}
                        </h3>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            Durée: {formatDuration(item.duration_seconds)}
                          </div>
                          <span>{item.document.document_type}</span>
                          {item.search_query && <span>Recherche: "{item.search_query}"</span>}
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="text-muted-foreground">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {filteredHistorique.length === 0 && historique.length > 0 && (
            <div className="text-center py-12">
              <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium text-primary mb-2">Aucun résultat</h3>
              <p className="text-muted-foreground">Aucune activité ne correspond à votre recherche</p>
            </div>
          )}

          {historique.length === 0 && (
            <div className="text-center py-12">
              <History className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium text-primary mb-2">Aucun historique</h3>
              <p className="text-muted-foreground">Vos consultations et recherches apparaîtront ici</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
