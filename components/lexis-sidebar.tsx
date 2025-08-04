"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { ChevronRight, ChevronDown, FileText, BookOpen, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface Document {
  id: string
  title: string
  subject?: string
  document_type?: string
  total_sections?: number
}

interface LexisSidebarProps {
  documents: Document[]
  selectedDocument?: string
  onDocumentSelect: (documentId: string) => void
  isOpen?: boolean
  onClose?: () => void
}

export function LexisSidebar({
  documents,
  selectedDocument,
  onDocumentSelect,
  isOpen = true,
  onClose,
}: LexisSidebarProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set())

  // Grouper les documents par type
  const documentsByType = useMemo(() => {
    const grouped: Record<string, Document[]> = {}

    documents.forEach((doc) => {
      const type = doc.document_type || "Autres documents"
      if (!grouped[type]) {
        grouped[type] = []
      }
      grouped[type].push(doc)
    })

    return grouped
  }, [documents])

  // Auto-expand sections qui ont des documents
  useState(() => {
    const sectionsWithDocs = new Set<string>()
    Object.keys(documentsByType).forEach((type) => {
      if (documentsByType[type].length > 0) {
        sectionsWithDocs.add(type)
      }
    })
    setExpandedSections(sectionsWithDocs)
  })

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections)
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId)
    } else {
      newExpanded.add(sectionId)
    }
    setExpandedSections(newExpanded)
  }

  const handleDocumentSelect = (documentId: string) => {
    onDocumentSelect(documentId)
    if (onClose) onClose() // Fermer sur mobile après sélection
  }

  const getTypeIcon = (type: string) => {
    if (type.toLowerCase().includes("code")) return BookOpen
    if (type.toLowerCase().includes("loi")) return FileText
    if (type.toLowerCase().includes("décret")) return FileText
    return FileText
  }

  return (
    <>
      {/* Overlay pour mobile */}
      {isOpen && <div className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" onClick={onClose} />}

      <div
        className={cn(
          "w-80 bg-background border-r border-border h-full overflow-y-auto transition-transform duration-300 ease-in-out z-50 custom-scrollbar",
          "lg:relative lg:translate-x-0",
          "fixed inset-y-0 left-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="p-3 sm:p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-primary">Contenus</h2>
            {onClose && (
              <Button variant="ghost" size="sm" onClick={onClose} className="lg:hidden p-2">
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>

          <div className="space-y-1">
            {Object.keys(documentsByType).length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-2">Aucun document disponible</p>
                <p className="text-xs text-muted-foreground">L'administrateur doit ajouter des documents PDF</p>
              </div>
            ) : (
              Object.entries(documentsByType).map(([type, docs]) => {
                const TypeIcon = getTypeIcon(type)
                return (
                  <div key={type}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start p-2 h-auto text-left hover:bg-accent/40 hover:text-accent text-primary"
                      onClick={() => toggleSection(type)}
                    >
                      <div className="flex items-center space-x-2 w-full">
                        {expandedSections.has(type) ? (
                          <ChevronDown className="w-4 h-4 text-accent flex-shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-accent flex-shrink-0" />
                        )}
                        <TypeIcon className="w-4 h-4 text-accent flex-shrink-0" />
                        <span className="text-sm text-primary truncate">{type}</span>
                        <span className="text-xs text-muted-foreground ml-auto">({docs.length})</span>
                      </div>
                    </Button>

                    {/* Documents sous cette catégorie */}
                    {expandedSections.has(type) && (
                      <div className="ml-6 mt-2 space-y-1">
                        {docs.map((doc) => (
                          <Button
                            key={doc.id}
                            variant="ghost"
                            className={cn(
                              "w-full justify-start p-2 h-auto text-left hover:bg-accent/60 text-sm text-primary",
                              selectedDocument === doc.id && "bg-accent/40 border-l-4 border-accent text-accent",
                            )}
                            onClick={() => handleDocumentSelect(doc.id)}
                          >
                            <div className="flex items-center space-x-2 w-full min-w-0">
                              <ChevronRight className="w-3 h-3 text-accent flex-shrink-0" />
                              <FileText className="w-4 h-4 text-accent flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <div className="truncate lexis-link font-medium">{doc.subject || doc.title}</div>
                                <div className="text-xs text-muted-foreground">{doc.total_sections || 0} sections</div>
                              </div>
                            </div>
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </>
  )
}
