'use client'

import { useEffect, useState } from 'react'

export default function SearchComponent() {
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null // ou un skeleton/loading
  }

  return (
    // votre composant de recherche
    <div>
      {/* contenu */}
    </div>
  )
}