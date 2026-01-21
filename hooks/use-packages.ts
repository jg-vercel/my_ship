'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import type { Package, CarrierId, DeliveryTrackerResponse } from '@/lib/types'
import { CARRIERS } from '@/lib/types'
import { parseTrackingResponse, savePackages, loadPackages } from '@/lib/delivery-utils'

const AUTO_REFRESH_INTERVAL = 5 * 60 * 1000 // 5분

async function fetchTrackingInfo(carrierId: string, trackingNumber: string): Promise<{
  data?: DeliveryTrackerResponse
  error?: string
}> {
  try {
    const url = `/api/track?carrierId=${encodeURIComponent(carrierId)}&trackingNumber=${encodeURIComponent(trackingNumber)}`
    const response = await fetch(url)
    
    if (!response.ok) {
      const errorData = await response.json()
      return { error: errorData.error || '조회에 실패했습니다.' }
    }
    
    const data = await response.json()
    return { data }
  } catch (error) {
    return { error: '네트워크 오류가 발생했습니다.' }
  }
}

export function usePackages() {
  const [packages, setPackages] = useState<Package[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [refreshingIds, setRefreshingIds] = useState<Set<string>>(new Set())
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true)
  const [lastAutoRefresh, setLastAutoRefresh] = useState<Date | null>(null)
  const [nextRefreshIn, setNextRefreshIn] = useState<number>(AUTO_REFRESH_INTERVAL / 1000)
  const refreshAllRef = useRef<(() => Promise<void>) | null>(null)

  useEffect(() => {
    const loaded = loadPackages()
    setPackages(loaded)
    setIsLoading(false)
    
    // Load auto-refresh setting
    const savedAutoRefresh = localStorage.getItem('autoRefreshEnabled')
    if (savedAutoRefresh !== null) {
      setAutoRefreshEnabled(JSON.parse(savedAutoRefresh))
    }
  }, [])

  useEffect(() => {
    if (!isLoading) {
      savePackages(packages)
    }
  }, [packages, isLoading])

  const addPackage = useCallback(async (trackingNumber: string, carrierId: CarrierId, name: string) => {
    const carrier = CARRIERS.find(c => c.id === carrierId)
    if (!carrier) return

    // Create initial package with loading state
    const tempId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const newPackage: Package = {
      id: tempId,
      trackingNumber,
      carrier: carrier.name,
      carrierId: carrier.id,
      name: name || `택배 ${trackingNumber.slice(-4)}`,
      status: 'pending',
      statusText: '조회 중...',
      lastUpdate: new Date().toLocaleString('ko-KR'),
      steps: [],
      createdAt: new Date().toISOString()
    }

    setPackages(prev => [newPackage, ...prev])

    // Fetch actual tracking data
    const { data, error } = await fetchTrackingInfo(carrierId, trackingNumber)
    
    setPackages(prev => prev.map(p => {
      if (p.id !== tempId) return p
      
      if (error) {
        return {
          ...p,
          statusText: '조회 실패',
          error,
          lastUpdate: new Date().toLocaleString('ko-KR')
        }
      }
      
      if (data) {
        const trackingData = parseTrackingResponse(data)
        return {
          ...p,
          status: trackingData.status,
          statusText: trackingData.statusText,
          steps: trackingData.steps,
          error: undefined,
          lastUpdate: new Date().toLocaleString('ko-KR')
        }
      }
      
      return p
    }))
  }, [])

  const removePackage = useCallback((id: string) => {
    setPackages(prev => prev.filter(p => p.id !== id))
  }, [])

  const refreshPackage = useCallback(async (id: string) => {
    const pkg = packages.find(p => p.id === id)
    if (!pkg) return

    setRefreshingIds(prev => new Set(prev).add(id))

    const { data, error } = await fetchTrackingInfo(pkg.carrierId, pkg.trackingNumber)
    
    setPackages(prev => prev.map(p => {
      if (p.id !== id) return p
      
      if (error) {
        return {
          ...p,
          error,
          lastUpdate: new Date().toLocaleString('ko-KR')
        }
      }
      
      if (data) {
        const trackingData = parseTrackingResponse(data)
        return {
          ...p,
          status: trackingData.status,
          statusText: trackingData.statusText,
          steps: trackingData.steps,
          error: undefined,
          lastUpdate: new Date().toLocaleString('ko-KR')
        }
      }
      
      return p
    }))

    setRefreshingIds(prev => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }, [packages])

  const refreshAll = useCallback(async () => {
    for (const pkg of packages) {
      await refreshPackage(pkg.id)
    }
    setLastAutoRefresh(new Date())
  }, [packages, refreshPackage])

  // Store refreshAll in ref for use in interval
  useEffect(() => {
    refreshAllRef.current = refreshAll
  }, [refreshAll])

  // Auto-refresh timer
  useEffect(() => {
    if (!autoRefreshEnabled || packages.length === 0 || isLoading) return

    // Countdown timer
    const countdownInterval = setInterval(() => {
      setNextRefreshIn(prev => {
        if (prev <= 1) {
          return AUTO_REFRESH_INTERVAL / 1000
        }
        return prev - 1
      })
    }, 1000)

    // Auto-refresh interval
    const refreshInterval = setInterval(() => {
      if (refreshAllRef.current) {
        refreshAllRef.current()
      }
    }, AUTO_REFRESH_INTERVAL)

    return () => {
      clearInterval(countdownInterval)
      clearInterval(refreshInterval)
    }
  }, [autoRefreshEnabled, packages.length, isLoading])

  // Save auto-refresh setting
  const toggleAutoRefresh = useCallback(() => {
    setAutoRefreshEnabled(prev => {
      const newValue = !prev
      localStorage.setItem('autoRefreshEnabled', JSON.stringify(newValue))
      if (newValue) {
        setNextRefreshIn(AUTO_REFRESH_INTERVAL / 1000)
      }
      return newValue
    })
  }, [])

  const clearDelivered = useCallback(() => {
    setPackages(prev => prev.filter(p => p.status !== 'delivered'))
  }, [])

  return {
    packages,
    isLoading,
    refreshingIds,
    autoRefreshEnabled,
    nextRefreshIn,
    lastAutoRefresh,
    addPackage,
    removePackage,
    refreshPackage,
    refreshAll,
    clearDelivered,
    toggleAutoRefresh
  }
}
