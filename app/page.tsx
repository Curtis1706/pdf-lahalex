"use client"

import { useState, useEffect, useMemo } from "react"
import { LexisHeader } from "@/components/lexis-header"
import { LexisBreadcrumb } from "@/components/lexis-breadcrumb"
import { LexisSidebar } from "@/components/lexis-sidebar"
import { LexisDocumentContent } from "@/components/lexis-document-content"
import { FileText, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useIsMobile } from "@/hooks/use-mobile"
import { EnhancedSearch } from "@/components/enhanced-search"

interface Document {
  id: string
  title: string
  filename: string
  document_type: string
  language?: string
  subject: string
  num_pages?: number
  total_sections?: number
  estimated_reading_time?: number
  created_at: string
}

interface Section {
  id: string
  title: string
  content: string[]
  level: number
  type: string
  start_index: number
  page_num: number
}

export default function HomePage() {
  const isMobile = useIsMobile()
  const [documents, setDocuments] = useState<Document[]>([])
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null)
  const [sections, setSections] = useState<Section[]>([])
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [searchValue, setSearchValue] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("Tous les contenus")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      fetchDocuments()
    }
  }, [mounted])

  // Filter documents based on header search term - moved before early returns
  const filteredDocuments = useMemo(() => {
    if (!searchValue) {
      return documents
    }
    const lowerCaseSearchTerm = searchValue.toLowerCase()
    return documents.filter(
      (doc) =>
        doc.title.toLowerCase().includes(lowerCaseSearchTerm) ||
        doc.subject?.toLowerCase().includes(lowerCaseSearchTerm) ||
        doc.document_type?.toLowerCase().includes(lowerCaseSearchTerm),
    )
  }, [documents, searchValue])

  const breadcrumbItems = [
    { label: "Codes" },
    ...(selectedDocument ? [{ label: selectedDocument.subject || selectedDocument.title }] : []),
  ]

  const fetchDocuments = async () => {
    try {
      const response = await fetch("/api/documents")
      if (response.ok) {
        const data = await response.json()
        setDocuments(data.documents || [])
      }
    } catch (error) {
      console.error("Error fetching documents:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) {
    return null // Évite l'erreur d'hydratation
  }

  const loadDocumentDetails = async (documentId: string) => {
    try {
      const response = await fetch(`/api/documents/${documentId}`)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      if (data.document) {
        setSelectedDocument(data.document)
        setSections(data.sections || [])
        setRecommendations(data.recommendations || [])
      }
    } catch (error) {
      console.error("Error loading document details:", error)
    }
  }

  const handleSearchInDocument = (query: string) => {
    setSearchValue(query)
    // Scroll to first occurrence of the search term
    setTimeout(() => {
      const firstMatch = document.querySelector('mark')
      if (firstMatch) {
        firstMatch.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }, 100)
  }

  const handleDocumentSelect = (documentId: string) => {
    loadDocumentDetails(documentId)
    if (isMobile) {
      setSidebarOpen(false) // Close main sidebar on mobile after document selection
    }
  }

  if (loading) {
    return (
      <div className="h-screen flex flex-col">
        <LexisHeader searchValue={searchValue} onSearchChange={setSearchValue} onCategoryChange={setSelectedCategory} />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement des documents...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col">
      <LexisHeader searchValue={searchValue} onSearchChange={setSearchValue} onCategoryChange={setSelectedCategory} />
      <LexisBreadcrumb items={breadcrumbItems} />

      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile menu button for main sidebar, positioned to not overlap with document sommaire button */}
        {isMobile && !sidebarOpen && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSidebarOpen(true)}
            className="absolute top-4 left-4 z-30 bg-white shadow-lg"
          >
            <Menu className="w-4 h-4 mr-2" />
            Menu
          </Button>
        )}

        <LexisSidebar
          documents={filteredDocuments} // Pass filtered documents
          selectedDocument={selectedDocument?.id}
          onDocumentSelect={handleDocumentSelect}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {selectedDocument && sections.length > 0 ? (
          <LexisDocumentContent 
            document={selectedDocument} 
            sections={sections} 
            searchTerm={searchValue}
            onSectionClick={(index) => {}}
            onSearchInDocument={handleSearchInDocument}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center max-w-md p-4">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {documents.length === 0 ? "Aucun document disponible" : "Sélectionnez un document"}
              </h3>
              <p className="text-gray-600 mb-4">
                {documents.length === 0
                  ? "Aucun document n'a été ajouté par l'administrateur."
                  : "Choisissez un document dans le menu pour afficher son contenu"}
              </p>
              {isMobile && documents.length > 0 && (
                <Button onClick={() => setSidebarOpen(true)}>
                  <Menu className="w-4 h-4 mr-2" />
                  Voir les documents
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}















