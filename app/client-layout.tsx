"use client"

import { useEffect, useState } from 'react'

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false)
  
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const htmlElement = document.documentElement
      if (htmlElement.hasAttribute('cz-shortcut-listen')) {
        htmlElement.removeAttribute('cz-shortcut-listen')
      }
    }
    setIsHydrated(true)
  }, [])

  if (!isHydrated) {
    return null
  }

  return <>{children}</>
} 