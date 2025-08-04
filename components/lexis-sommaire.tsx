import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ChevronRight, ChevronDown, X } from "lucide-react"

interface Section {
  id: string
  title: string
  content: string[]
  level: number
  type: string
  start_index: number
  page_num: number
}

interface LexisSommaireProps {
  sections: Section[]
  selectedSection: number
  onSectionClick: (index: number) => void
  onClose: () => void
}

export function LexisSommaire({ 
  sections, 
  selectedSection, 
  onSectionClick, 
  onClose 
}: LexisSommaireProps) {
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

  const isExpanded = (sectionId: string) => expandedSections.has(sectionId)

  const getChildSections = (parentLevel: number, startIndex: number) => {
    const children: Section[] = []
    for (let i = startIndex + 1; i < sections.length; i++) {
      if (sections[i].level <= parentLevel) break
      if (sections[i].level === parentLevel + 1) {
        children.push(sections[i])
      }
    }
    return children
  }

  // Fonction pour structurer les sections selon la hiérarchie juridique (exactement comme l'image)
  const structureSections = (sections: Section[]) => {
    const structured: any[] = []
    let currentPartie: any = null
    let currentLivre: any = null
    let currentTitre: any = null
    let currentChapitre: any = null

    sections.forEach((section, index) => {
      const title = section.title.toLowerCase()
      
      // Hiérarchie exacte comme l'image : Partie → Livre → Titre → Article
      if (title.includes('partie législative') || title.includes('partie réglementaire')) {
        currentPartie = {
          ...section,
          children: [],
          type: 'partie'
        }
        structured.push(currentPartie)
        currentLivre = null
        currentTitre = null
        currentChapitre = null
      }
      // Détecter les livres (niveau 2)
      else if (title.includes('livre')) {
        currentLivre = {
          ...section,
          children: [],
          type: 'livre'
        }
        if (currentPartie) {
          currentPartie.children.push(currentLivre)
        } else {
          structured.push(currentLivre)
        }
        currentTitre = null
        currentChapitre = null
      }
      // Détecter les titres (niveau 3)
      else if (title.includes('titre')) {
        currentTitre = {
          ...section,
          children: [],
          type: 'titre'
        }
        if (currentLivre) {
          currentLivre.children.push(currentTitre)
        } else if (currentPartie) {
          currentPartie.children.push(currentTitre)
        } else {
          structured.push(currentTitre)
        }
        currentChapitre = null
      }
      // Détecter les chapitres (niveau 4)
      else if (title.includes('chapitre')) {
        currentChapitre = {
          ...section,
          children: [],
          type: 'chapitre'
        }
        if (currentTitre) {
          currentTitre.children.push(currentChapitre)
        } else if (currentLivre) {
          currentLivre.children.push(currentChapitre)
        } else if (currentPartie) {
          currentPartie.children.push(currentChapitre)
        } else {
          structured.push(currentChapitre)
        }
      }
      // Articles et autres sections (niveau 5+)
      else {
        const item = {
          ...section,
          type: 'article'
        }
        if (currentChapitre) {
          currentChapitre.children.push(item)
        } else if (currentTitre) {
          currentTitre.children.push(item)
        } else if (currentLivre) {
          currentLivre.children.push(item)
        } else if (currentPartie) {
          currentPartie.children.push(item)
        } else {
          structured.push(item)
        }
      }
    })

    return structured
  }

  const renderSection = (section: Section, index: number, depth: number = 0) => {
    const children = getChildSections(section.level, index)
    const hasChildren = children.length > 0
    const expanded = isExpanded(section.id)

    return (
      <div key={section.id}>
        <button
          onClick={() => {
            if (hasChildren) {
              toggleSection(section.id)
            } else {
              onSectionClick(index)
            }
          }}
          className={`w-full text-left p-2 rounded text-sm hover:bg-gray-200 transition-colors flex items-center ${
            selectedSection === index ? 'bg-blue-100 text-blue-800 font-medium' : 'text-gray-700'
          }`}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
        >
          {hasChildren ? (
            expanded ? (
              <ChevronDown className="h-4 w-4 mr-2 flex-shrink-0" />
            ) : (
              <ChevronRight className="h-4 w-4 mr-2 flex-shrink-0" />
            )
          ) : (
            <div className="w-4 h-4 mr-2 flex-shrink-0 flex items-center justify-center">
              <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
            </div>
          )}
          <span className="truncate">{section.title}</span>
        </button>
        
        {hasChildren && expanded && (
          <div className="relative">
            {/* Ligne de connexion verticale */}
            <div 
              className="absolute left-0 top-0 bottom-0 w-px bg-gray-300"
              style={{ left: `${depth * 16 + 12}px` }}
            />
            {children.map((child, childIndex) => {
              const childActualIndex = sections.findIndex(s => s.id === child.id)
              return renderSection(child, childActualIndex, depth + 1)
            })}
          </div>
        )}
      </div>
    )
  }

  const structuredSections = structureSections(sections)

  const renderStructuredSection = (section: any, depth: number = 0) => {
    const hasChildren = section.children && section.children.length > 0
    const expanded = isExpanded(section.id)

    return (
      <div key={section.id}>
        <button
          onClick={() => {
            if (hasChildren) {
              toggleSection(section.id)
            } else {
              const originalIndex = sections.findIndex(s => s.id === section.id)
              onSectionClick(originalIndex)
            }
          }}
          className={`w-full text-left p-2 rounded text-sm hover:bg-gray-200 transition-colors flex items-center ${
            selectedSection === sections.findIndex(s => s.id === section.id) ? 'bg-blue-100 text-blue-800 font-medium' : 'text-gray-600'
          }`}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
        >
          {hasChildren ? (
            expanded ? (
              <ChevronDown className="h-4 w-4 mr-2 flex-shrink-0" />
            ) : (
              <ChevronRight className="h-4 w-4 mr-2 flex-shrink-0" />
            )
          ) : (
            <div className="w-4 h-4 mr-2 flex-shrink-0 flex items-center justify-center">
              <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
            </div>
          )}
          <span className="truncate">{section.title}</span>
        </button>
        
        {hasChildren && expanded && (
          <div className="relative">
            {/* Ligne de connexion verticale */}
            <div 
              className="absolute left-0 top-0 bottom-0 w-px bg-gray-300"
              style={{ left: `${depth * 16 + 12}px` }}
            />
            {section.children.map((child: any) => {
              return renderStructuredSection(child, depth + 1)
            })}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="w-80 border-r bg-gray-50 flex flex-col">
      <div className="p-4 border-b bg-white">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Sommaire</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-1">
          {structuredSections.map((section) => renderStructuredSection(section))}
        </div>
      </ScrollArea>
    </div>
  )
} 