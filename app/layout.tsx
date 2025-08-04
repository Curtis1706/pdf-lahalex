import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "LAHALEX - Plateforme Juridique Professionnelle",
  description: "Accédez à une bibliothèque complète de documents juridiques avec recherche avancée et analyse IA",
  generator: "LAHALEX",
  keywords: "droit, juridique, codes, lois, jurisprudence, Bénin, Afrique",
  authors: [{ name: "LAHALEX" }],
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <body className={`${inter.className} bg-background text-foreground overflow-x-hidden`}>
        <div className="min-h-screen flex flex-col">
          <main className="flex-1">{children}</main>
          <footer className="w-full bg-primary text-white py-4 sm:py-6 mt-8 sm:mt-12 border-t border-primary/20">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-bold text-accent">LAHALEX</span>
                <span className="text-xs sm:text-sm text-white/80">
                  &copy; {new Date().getFullYear()} Tous droits réservés
                </span>
              </div>
              <div className="flex flex-wrap gap-3 sm:gap-4 text-white/80 text-xs sm:text-sm">
                <a href="#" className="hover:text-accent underline-offset-2 transition-colors">
                  Mentions légales
                </a>
                <a href="#" className="hover:text-accent underline-offset-2 transition-colors">
                  Contact
                </a>
                <a href="#" className="hover:text-accent underline-offset-2 transition-colors">
                  CGU
                </a>
                <a href="#" className="hover:text-accent underline-offset-2 transition-colors">
                  Politique de confidentialité
                </a>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}
