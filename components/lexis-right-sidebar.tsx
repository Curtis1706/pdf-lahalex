import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Search, 
  ExternalLink, 
  Download, 
  Printer, 
  FolderPlus,
  MessageSquare,
  Calendar,
  FileText,
  ChevronDown,
  ChevronRight
} from "lucide-react"

interface Decision {
  id: string
  court: string
  date: string
  number: string
  type: string
  analysis?: string
}

interface Version {
  id: string
  date: string
  description: string
  isCurrent: boolean
}

interface LexisRightSidebarProps {
  documentTitle?: string
  decisions?: Decision[]
  versions?: Version[]
  onSearchInDocument?: (query: string) => void
}

export function LexisRightSidebar({ 
  documentTitle,
  decisions = [],
  versions = [],
  onSearchInDocument 
}: LexisRightSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set())

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections)
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId)
    } else {
      newExpanded.add(sectionId)
    }
    setExpandedSections(newExpanded)
  }

  const handleSearch = () => {
    if (onSearchInDocument && searchQuery.trim()) {
      onSearchInDocument(searchQuery.trim())
    }
  }

  return (
    <div className="w-80 border-l bg-gray-50 flex flex-col">
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Recherche dans le document */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Search className="h-4 w-4 text-gray-600" />
              <h4 className="font-medium text-gray-900">Recherchez dans le document</h4>
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Tapez vos mots-clés..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                className="flex-1"
              />
              <Button size="sm" onClick={handleSearch}>
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Actions rapides */}
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Printer className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <FolderPlus className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <MessageSquare className="h-4 w-4" />
            </Button>
          </div>

          {/* Autres versions */}
          {versions.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">
                  Autre(s) version(s) ({versions.length})
                </h4>
                <Button variant="ghost" size="sm">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-2">
                {versions.map((version) => (
                  <Card key={version.id} className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {version.date}
                        </div>
                        <div className="text-xs text-gray-500">
                          {version.description}
                        </div>
                      </div>
                      {version.isCurrent && (
                        <Badge variant="secondary" className="text-xs">
                          Actuelle
                        </Badge>
                      )}
                    </div>
                  </Card>
                ))}
                <Button variant="ghost" size="sm" className="w-full text-blue-600">
                  Voir tout
                </Button>
              </div>
            </div>
          )}

          {/* Décisions visées */}
          {decisions.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">
                  Visé par la décision ({decisions.length})
                </h4>
                <Button variant="ghost" size="sm">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-3">
                {decisions.slice(0, 3).map((decision) => (
                  <Card key={decision.id} className="p-3">
                    <div className="text-xs text-gray-500 mb-1">
                      {decision.court}, {decision.date}, n° {decision.number}
                    </div>
                    <div className="text-xs text-blue-600">
                      ({decision.analysis || "Analyse JurisData"})
                    </div>
                  </Card>
                ))}
                {decisions.length > 3 && (
                  <Button variant="ghost" size="sm" className="w-full text-blue-600">
                    Voir tout ({decisions.length})
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Décisions citant cet article */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-gray-900">
                Décisions citant cet article (197)
              </h4>
              <Button variant="ghost" size="sm">
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
            <Card className="p-3">
              <div className="text-xs text-gray-500 mb-1">
                Tribunal judiciaire, Quimper, 1re chambre, 4 juillet 2025, n° 24/02387
              </div>
              <div className="text-xs text-blue-600">
                (Texte)
              </div>
            </Card>
          </div>

          {/* Informations de version */}
          <div className="border-t pt-4">
            <div className="space-y-2 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <Calendar className="h-3 w-3" />
                <span>Version en vigueur depuis le 8 décembre 2013</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-3 w-3" />
                <span>Modifié par LOI n°2013-1117 du 6 décembre 2013 - art. 30</span>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Bouton d'avis en bas */}
      <div className="p-4 border-t bg-white">
        <Button 
          variant="outline" 
          className="w-full bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
        >
          <MessageSquare className="h-4 w-4 mr-2" />
          Votre avis
        </Button>
      </div>
    </div>
  )
} 