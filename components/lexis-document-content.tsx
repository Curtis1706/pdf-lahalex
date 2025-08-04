import { useState, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LexisSommaire } from "@/components/lexis-sommaire"
import { LexisRightSidebar } from "@/components/lexis-right-sidebar"
import { 
  Search, 
  BookOpen, 
  Calendar, 
  FileText, 
  ChevronDown,
  MessageSquare,
  ExternalLink,
  Copy,
  Share2,
  X,
  ChevronRight
} from "lucide-react"

interface Section {
  id: string
  title: string
  content: string[]
  level: number
  type: string
  pageNum?: number
}

interface Document {
  id: string
  title: string
  subject: string
  document_type: string
  created_at: string
}

interface LexisDocumentContentProps {
  document: Document | null
  sections: Section[]
  searchTerm: string
  onSectionClick: (index: number) => void
  onSearchInDocument?: (query: string) => void
}

export function LexisDocumentContent({ 
  document, 
  sections, 
  searchTerm, 
  onSectionClick,
  onSearchInDocument
}: LexisDocumentContentProps) {
  const [selectedSection, setSelectedSection] = useState<number>(0)
  const [showAnnotations, setShowAnnotations] = useState(false)
  const [showSommaire, setShowSommaire] = useState(false)
  const [selectedVersion, setSelectedVersion] = useState("13/10/2013")
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  const scrollToSection = useCallback((index: number) => {
    setSelectedSection(index)
    const element = globalThis.document?.getElementById(`content-section-${index}`)
    if (element && scrollAreaRef.current) {
      const elementTop = element.offsetTop
      const container = scrollAreaRef.current.parentElement
      if (container) {
        container.scrollTo({ top: elementTop - 100, behavior: "smooth" })
      }
    }
  }, [])

  const highlightText = (text: string, term: string) => {
    if (!term) return text
    const regex = new RegExp(`(${term})`, "gi")
    return text.replace(regex, '<mark class="bg-yellow-200 px-1 rounded font-medium">$1</mark>')
  }

  if (!document) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Sélectionnez un document
          </h3>
          <p className="text-gray-500">
            Choisissez un document dans la liste pour commencer la lecture
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-white h-full">
      {/* En-tête du document */}
      <div className="border-b bg-white p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="text-blue-600 border-blue-600">
                {document.document_type}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {document.title}
            </h1>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Version en vigueur depuis le 8 décembre 2013
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowSommaire(true)}>
              <BookOpen className="h-4 w-4 mr-1" />
              Sommaire
            </Button>
            <Button variant="outline" size="sm">
              <MessageSquare className="h-4 w-4 mr-1" />
              Commenté
            </Button>
            <Button variant="outline" size="sm">
              <Search className="h-4 w-4 mr-1" />
              Recherchez dans le document
            </Button>
            <Button variant="outline" size="sm">
              <Copy className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex" style={{ height: 'calc(100vh - 200px)' }}>
        {/* Sommaire/Table des matières */}
        {showSommaire && (
          <LexisSommaire
            sections={sections}
            selectedSection={selectedSection}
            onSectionClick={scrollToSection}
            onClose={() => setShowSommaire(false)}
          />
        )}

        {/* Contenu principal */}
        <div className="flex-1 overflow-y-auto" style={{ height: 'calc(100vh - 250px)' }}>
          <div className="p-6 max-w-4xl" ref={scrollAreaRef}>
            {/* Section de comparaison des versions */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-700">Comparer les versions :</span>
                <Select value={selectedVersion} onValueChange={setSelectedVersion}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="13/10/2013">13/10/2013</SelectItem>
                    <SelectItem value="01/01/2002">01/01/2002</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  <Search className="h-4 w-4 mr-1" />
                  Comparer
                </Button>
              </div>
              <div className="mt-2 text-xs text-gray-600">
                <div>Version en vigueur depuis le 8 décembre 2013</div>
                <div>Modifié par LOI n°2013-1117 du 6 décembre 2013 - art. 30</div>
              </div>
            </div>

            {sections.map((section, index) => (
              <div
                key={section.id}
                id={`content-section-${index}`}
                className="mb-8"
              >
                {section.type === 'article' && (
                  <div className="border-l-4 border-blue-600 pl-4 mb-4">
                    <h2 className="text-xl font-bold text-gray-900 mb-3">
                      {section.title}
                    </h2>
                    <div className="prose prose-gray max-w-none">
                      {section.content.map((paragraph, pIndex) => (
                        <p
                          key={pIndex}
                          className="mb-3 text-gray-700 leading-relaxed text-justify"
                          dangerouslySetInnerHTML={{
                            __html: highlightText(paragraph, searchTerm)
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
                
                {section.type !== 'article' && (
                  <div className="mb-4">
                    <h3 className={`font-semibold mb-2 ${
                      section.level <= 2 ? 'text-lg' : 'text-base'
                    }`}>
                      {section.title}
                    </h3>
                    <div className="prose prose-gray max-w-none">
                      {section.content.map((paragraph, pIndex) => (
                        <p
                          key={pIndex}
                          className="mb-2 text-gray-700 leading-relaxed"
                          dangerouslySetInnerHTML={{
                            __html: highlightText(paragraph, searchTerm)
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Section Lien(s) relatif(s) */}
            <div className="mt-8 border-t pt-6">
              <Button
                variant="ghost"
                className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
                onClick={() => setShowAnnotations(!showAnnotations)}
              >
                <span className="font-medium">Lien(s) relatif(s) à cet article</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${
                  showAnnotations ? 'rotate-180' : ''
                }`} />
              </Button>
              
              {showAnnotations && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    © Direction légale de l'information administrative - DILA
                  </p>
                </div>
              )}
            </div>

            {/* Annotations LexisNexis */}
            <div className="mt-8 border-t pt-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="h-5 w-5 text-gray-600" />
                <h3 className="text-lg font-semibold text-gray-900">
                  Annotations LexisNexis
                </h3>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-800">
                  Annotations et commentaires disponibles pour cet article
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar droite avec le nouveau composant */}
        <LexisRightSidebar
          documentTitle={document?.title}
          decisions={[
            {
              id: "1",
              court: "Cour d'appel, Dijon, Chambre correctionnelle",
              date: "13 Septembre 2018",
              number: "18/537",
              type: "Analyse JurisData"
            },
            {
              id: "2", 
              court: "Cour d'appel, Nancy, 5e chambre commerciale",
              date: "30 Mars 2016",
              number: "15/00985",
              type: "Analyse JurisData"
            }
          ]}
          versions={[
            {
              id: "1",
              date: "13/10/2013",
              description: "Version actuelle",
              isCurrent: true
            },
            {
              id: "2",
              date: "01/01/2002", 
              description: "Version précédente",
              isCurrent: false
            }
          ]}
          onSearchInDocument={onSearchInDocument}
        />
      </div>
    </div>
  )
}














