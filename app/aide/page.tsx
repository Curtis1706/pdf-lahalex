"use client"

import { LexisHeader } from "@/components/lexis-header"
import { LexisBreadcrumb } from "@/components/lexis-breadcrumb"
import { useState } from "react"
import { HelpCircle, Search, Book, MessageCircle, Mail, Phone, FileText, Video } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function AidePage() {
  const [searchTerm, setSearchTerm] = useState("")

  const faqItems = [
    {
      question: "Comment rechercher un document spécifique ?",
      reponse:
        "Utilisez la barre de recherche en haut de la page. Vous pouvez rechercher par mots-clés, numéros d'articles, ou titres de documents.",
    },
    {
      question: "Comment organiser mes documents en dossiers ?",
      reponse:
        "Rendez-vous dans la section 'Dossiers' et cliquez sur 'Nouveau dossier' pour créer une nouvelle collection thématique.",
    },
    {
      question: "Puis-je télécharger les documents ?",
      reponse: "Oui, vous pouvez télécharger les documents au format PDF ou texte selon vos besoins.",
    },
    {
      question: "Comment fonctionne l'historique ?",
      reponse:
        "L'historique enregistre automatiquement vos consultations, recherches et téléchargements pour un accès rapide.",
    },
  ]

  const ressources = [
    {
      titre: "Guide de démarrage",
      description: "Apprenez les bases de LAHALEX",
      icone: Book,
      type: "PDF",
    },
    {
      titre: "Tutoriels vidéo",
      description: "Vidéos explicatives des fonctionnalités",
      icone: Video,
      type: "Vidéo",
    },
    {
      titre: "Documentation complète",
      description: "Guide détaillé de toutes les fonctionnalités",
      icone: FileText,
      type: "Web",
    },
  ]

  const breadcrumbItems = [{ label: "Accueil" }, { label: "Aide" }]

  return (
    <div className="h-screen flex flex-col">
      <LexisHeader searchValue={searchTerm} onSearchChange={setSearchTerm} />
      <LexisBreadcrumb items={breadcrumbItems} />

      <div className="flex-1 overflow-y-auto bg-background">
        <div className="max-w-4xl mx-auto p-4 sm:p-6">
          <div className="mb-8 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-primary mb-2">Centre d'aide</h1>
            <p className="text-muted-foreground">Trouvez rapidement les réponses à vos questions</p>
          </div>

          {/* Barre de recherche d'aide */}
          <div className="mb-8">
            <div className="relative max-w-2xl mx-auto lexis-search-bar">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                placeholder="Rechercher dans l'aide..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 py-3 text-lg border-0 focus:ring-0"
              />
            </div>
          </div>

          {/* Contact rapide */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card className="text-center border-border">
              <CardContent className="p-6">
                <MessageCircle className="w-8 h-8 text-accent mx-auto mb-3" />
                <h3 className="font-medium text-primary mb-2">Chat en direct</h3>
                <p className="text-sm text-muted-foreground mb-3">Assistance immédiate</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-accent text-accent hover:bg-accent hover:text-white bg-transparent"
                >
                  Démarrer le chat
                </Button>
              </CardContent>
            </Card>

            <Card className="text-center border-border">
              <CardContent className="p-6">
                <Mail className="w-8 h-8 text-accent mx-auto mb-3" />
                <h3 className="font-medium text-primary mb-2">Email</h3>
                <p className="text-sm text-muted-foreground mb-3">support@lahalex.com</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-accent text-accent hover:bg-accent hover:text-white bg-transparent"
                >
                  Envoyer un email
                </Button>
              </CardContent>
            </Card>

            <Card className="text-center border-border">
              <CardContent className="p-6">
                <Phone className="w-8 h-8 text-accent mx-auto mb-3" />
                <h3 className="font-medium text-primary mb-2">Téléphone</h3>
                <p className="text-sm text-muted-foreground mb-3">+229 XX XX XX XX</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-accent text-accent hover:bg-accent hover:text-white bg-transparent"
                >
                  Appeler
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* FAQ */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-primary mb-4">Questions fréquentes</h2>
            <div className="space-y-4">
              {faqItems.map((item, index) => (
                <Card key={index} className="border-border">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base text-primary flex items-start">
                      <HelpCircle className="w-5 h-5 text-accent mr-2 flex-shrink-0 mt-0.5" />
                      {item.question}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-muted-foreground ml-7">{item.reponse}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Ressources */}
          <div>
            <h2 className="text-xl font-bold text-primary mb-4">Ressources utiles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ressources.map((ressource, index) => (
                <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer border-border">
                  <CardContent className="p-6 text-center">
                    <ressource.icone className="w-12 h-12 text-accent mx-auto mb-3" />
                    <h3 className="font-medium text-primary mb-2">{ressource.titre}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{ressource.description}</p>
                    <span className="inline-block px-2 py-1 bg-accent/10 text-accent text-xs rounded-full">
                      {ressource.type}
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
