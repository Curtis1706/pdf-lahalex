"use client"

import type React from "react"

import { Search, Bell, Menu, Grid3X3, X, Folder, History, HelpCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import Link from "next/link"

interface LexisHeaderProps {
  searchValue?: string
  onSearchChange?: (value: string) => void
  onCategoryChange?: (category: string) => void // New prop for category change
}

export function LexisHeader({ searchValue = "", onSearchChange, onCategoryChange }: LexisHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState("Tous les contenus")

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const category = e.target.value
    setSelectedCategory(category)
    onCategoryChange?.(category)
  }

  return (
    <header className="bg-primary text-white border-b border-primary/20 relative z-50">
      <div className="px-3 sm:px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Left Section */}
          <div className="flex items-center space-x-2 sm:space-x-4 min-w-0">
            <Button
              variant="ghost"
              size="sm"
              className="text-accent hover:bg-primary/80 p-2 lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>

            <Button variant="ghost" size="sm" className="text-accent hover:bg-primary/80 p-2 hidden lg:flex">
              <Grid3X3 className="w-5 h-5" />
            </Button>

            <Link href="/" className="flex items-center space-x-2 sm:space-x-3 min-w-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold text-lg sm:text-xl">L</span>
              </div>
              <div className="min-w-0">
                <span className="text-xl sm:text-2xl font-bold text-accent truncate">LAHALEX</span>
              </div>
            </Link>
          </div>

          {/* Center Section - Search (Desktop) */}
          <div className="flex-1 max-w-2xl mx-4 sm:mx-8 hidden md:block">
            <div className="relative lexis-search-bar">
              <Input
                type="text"
                placeholder="Tapez votre mot clé..."
                value={searchValue}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="w-full bg-white text-foreground border-0 rounded-l-md pr-32 placeholder:text-muted-foreground focus:ring-0"
              />
              <div className="absolute right-0 top-0 flex h-full">
                <select
                  className="bg-accent text-primary border-0 px-3 py-2 text-sm rounded-none h-full"
                  value={selectedCategory}
                  onChange={handleCategoryChange}
                >
                  <option value="Tous les contenus">Tous les contenus</option>
                  <option value="Code juridique">Codes</option>
                  <option value="Loi">Lois</option>
                  <option value="Décret">Décrets</option>
                  <option value="Ordonnance">Ordonnances</option>
                  <option value="Jurisprudence">Jurisprudence</option>
                  <option value="Document">Autres documents</option>
                </select>
                <Button className="lexis-button-primary rounded-l-none px-4 h-full border-l border-primary">
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-1 sm:space-x-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-accent hover:bg-primary/80 p-2 md:hidden"
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
            >
              <Search className="w-4 h-4" />
            </Button>

            <Link href="/recherche-avancee">
              <Button
                variant="ghost"
                size="sm"
                className="text-accent hover:bg-primary/80 text-xs sm:text-sm px-2 sm:px-3 hidden xl:flex"
              >
                Recherche avancée
              </Button>
            </Link>

            <Link href="/dossiers">
              <Button
                variant="ghost"
                size="sm"
                className="text-accent hover:bg-primary/80 text-xs sm:text-sm px-2 sm:px-3 hidden lg:flex items-center"
              >
                <Folder className="w-4 h-4 mr-1" />
                Dossiers
              </Button>
            </Link>

            <Link href="/historique">
              <Button
                variant="ghost"
                size="sm"
                className="text-accent hover:bg-primary/80 text-xs sm:text-sm px-2 sm:px-3 hidden lg:flex items-center"
              >
                <History className="w-4 h-4 mr-1" />
                Historique
              </Button>
            </Link>

            <Button variant="ghost" size="sm" className="text-accent hover:bg-primary/80 p-2">
              <Bell className="w-4 h-4" />
            </Button>

            <Link href="/aide">
              <Button
                variant="ghost"
                size="sm"
                className="text-accent hover:bg-primary/80 text-xs sm:text-sm px-2 sm:px-3 hidden sm:flex items-center"
              >
                <HelpCircle className="w-4 h-4 mr-1" />
                Aide
              </Button>
            </Link>
          </div>
        </div>

        {/* Mobile Search */}
        {mobileSearchOpen && (
          <div className="mt-3 md:hidden">
            <div className="relative lexis-search-bar">
              <Input
                type="text"
                placeholder="Tapez votre mot clé..."
                value={searchValue}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="w-full bg-white text-foreground border-0 pr-20 placeholder:text-muted-foreground focus:ring-0"
              />
              <Button className="absolute right-1 top-1/2 transform -translate-y-1/2 lexis-button-primary px-3 h-8">
                <Search className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="mt-3 lg:hidden bg-primary/90 rounded-lg p-3">
            <div className="flex flex-col space-y-2">
              <Link href="/recherche-avancee">
                <Button variant="ghost" size="sm" className="text-accent hover:bg-primary/80 justify-start w-full">
                  Recherche avancée
                </Button>
              </Link>
              <Link href="/dossiers">
                <Button variant="ghost" size="sm" className="text-accent hover:bg-primary/80 justify-start w-full">
                  <Folder className="w-4 h-4 mr-2" />
                  Dossiers
                </Button>
              </Link>
              <Link href="/historique">
                <Button variant="ghost" size="sm" className="text-accent hover:bg-primary/80 justify-start w-full">
                  <History className="w-4 h-4 mr-2" />
                  Historique
                </Button>
              </Link>
              <Link href="/aide">
                <Button variant="ghost" size="sm" className="text-accent hover:bg-primary/80 justify-start w-full">
                  <HelpCircle className="w-4 h-4 mr-2" />
                  Aide
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
