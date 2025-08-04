"use client"

import { LexisHeader } from "@/components/lexis-header"
import { LexisBreadcrumb } from "@/components/lexis-breadcrumb"
import { useState, useEffect } from "react"
import { Folder, Plus, Search, Calendar, FileText, Trash2, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface Dossier {
  id: string
  nom: string
  description: string
  documents_count: number
  created_at: string
  updated_at: string
}

export default function DossiersPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [dossiers, setDossiers] = useState<Dossier[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [newDossier, setNewDossier] = useState({ nom: "", description: "" })
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    loadDossiers()
  }, [])

  const loadDossiers = async () => {
    try {
      const response = await fetch("/api/dossiers")
      const data = await response.json()

      if (data.success) {
        setDossiers(data.dossiers)
      }
    } catch (error) {
      console.error("Error loading dossiers:", error)
    } finally {
      setLoading(false)
    }
  }

  const createDossier = async () => {
    if (!newDossier.nom.trim()) return

    setCreating(true)
    try {
      const response = await fetch("/api/dossiers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newDossier),
      })

      const data = await response.json()

      if (data.success) {
        setDossiers([data.dossier, ...dossiers])
        setNewDossier({ nom: "", description: "" })
        setShowCreateDialog(false)
      }
    } catch (error) {
      console.error("Error creating dossier:", error)
    } finally {
      setCreating(false)
    }
  }

  const deleteDossier = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce dossier ?")) return

    try {
      const response = await fetch(`/api/dossiers/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setDossiers(dossiers.filter((d) => d.id !== id))
      }
    } catch (error) {
      console.error("Error deleting dossier:", error)
    }
  }

  const filteredDossiers = dossiers.filter(
    (dossier) =>
      dossier.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dossier.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const breadcrumbItems = [{ label: "Accueil" }, { label: "Dossiers" }]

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
        <div className="max-w-6xl mx-auto p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-primary mb-2">Mes Dossiers</h1>
              <p className="text-muted-foreground">Organisez vos documents juridiques par thématique</p>
            </div>

            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button className="lexis-button-primary">
                  <Plus className="w-4 h-4 mr-2" />
                  Nouveau dossier
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Créer un nouveau dossier</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="nom">Nom du dossier</Label>
                    <Input
                      id="nom"
                      value={newDossier.nom}
                      onChange={(e) => setNewDossier({ ...newDossier, nom: e.target.value })}
                      placeholder="Ex: Droit Commercial 2024"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description (optionnelle)</Label>
                    <Textarea
                      id="description"
                      value={newDossier.description}
                      onChange={(e) => setNewDossier({ ...newDossier, description: e.target.value })}
                      placeholder="Description du dossier..."
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                      Annuler
                    </Button>
                    <Button onClick={createDossier} disabled={creating || !newDossier.nom.trim()}>
                      {creating ? "Création..." : "Créer"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="mb-6">
            <div className="relative max-w-md lexis-search-bar">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Rechercher dans mes dossiers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-0 focus:ring-0"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDossiers.map((dossier) => (
              <Card key={dossier.id} className="hover:shadow-lg transition-shadow border-border">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <Folder className="w-8 h-8 text-accent flex-shrink-0" />
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" className="text-muted-foreground p-1">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground p-1 hover:text-red-600"
                        onClick={() => deleteDossier(dossier.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <CardTitle className="text-lg text-primary">{dossier.nom}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{dossier.description || "Aucune description"}</p>
                  <div className="space-y-2 text-xs text-muted-foreground">
                    <div className="flex items-center">
                      <FileText className="w-3 h-3 mr-2" />
                      {dossier.documents_count} documents
                    </div>
                    <div className="flex items-center">
                      <Calendar className="w-3 h-3 mr-2" />
                      Modifié le {new Date(dossier.updated_at).toLocaleDateString("fr-FR")}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Carte pour créer un nouveau dossier */}
            <Card
              className="border-2 border-dashed border-accent/50 hover:border-accent transition-colors cursor-pointer"
              onClick={() => setShowCreateDialog(true)}
            >
              <CardContent className="flex flex-col items-center justify-center h-full p-6 text-center">
                <Plus className="w-12 h-12 text-accent mb-3" />
                <h3 className="font-medium text-primary mb-2">Créer un nouveau dossier</h3>
                <p className="text-sm text-muted-foreground">Organisez vos documents par thématique</p>
              </CardContent>
            </Card>
          </div>

          {filteredDossiers.length === 0 && dossiers.length > 0 && (
            <div className="text-center py-12">
              <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium text-primary mb-2">Aucun résultat</h3>
              <p className="text-muted-foreground">Aucun dossier ne correspond à votre recherche</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
