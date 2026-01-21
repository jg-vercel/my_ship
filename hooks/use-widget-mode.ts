'use client'

import { useState, useEffect } from 'react'

const WIDGET_BREAKPOINT = 500 // px

export function useWidgetMode() {
  const [isWidgetMode, setIsWidgetMode] = useState(false)
  const [manualWidgetMode, setManualWidgetMode] = useState<boolean | null>(null)

  useEffect(() => {
    const checkWidth = () => {
      if (manualWidgetMode !== null) {
        setIsWidgetMode(manualWidgetMode)
      } else {
        setIsWidgetMode(window.innerWidth < WIDGET_BREAKPOINT)
      }
    }

    checkWidth()
    window.addEventListener('resize', checkWidth)
    return () => window.removeEventListener('resize', checkWidth)
  }, [manualWidgetMode])

  const toggleWidgetMode = () => {
    setManualWidgetMode(prev => {
      if (prev === null) return true
      if (prev === true) return false
      return null
    })
  }

  return {
    isWidgetMode,
    toggleWidgetMode
  }
}
