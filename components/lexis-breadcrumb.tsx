"use client"

import { ChevronRight, Home } from "lucide-react"
import { Button } from "@/components/ui/button"

interface LexisBreadcrumbProps {
  items: Array<{ label: string; href?: string }>
}

export function LexisBreadcrumb({ items }: LexisBreadcrumbProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-3 sm:px-4 py-2">
      <nav className="flex items-center space-x-2 text-sm overflow-x-auto">
        <Button variant="ghost" size="sm" className="p-1 h-auto text-blue-600 hover:text-blue-800 flex-shrink-0">
          <Home className="w-4 h-4" />
        </Button>

        {items.map((item, index) => (
          <div key={index} className="flex items-center space-x-2 flex-shrink-0">
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <Button
              variant="ghost"
              size="sm"
              className="p-1 h-auto text-blue-600 hover:text-blue-800 hover:underline whitespace-nowrap"
            >
              {item.label}
            </Button>
          </div>
        ))}
      </nav>
    </div>
  )
}
