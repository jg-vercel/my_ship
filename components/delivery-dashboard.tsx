'use client'

import { Header } from './header'
import { StatsBar } from './stats-bar'
import { PackageList } from './package-list'
import { WidgetView } from './widget-view'
import { usePackages } from '@/hooks/use-packages'
import { useWidgetMode } from '@/hooks/use-widget-mode'
import { Loader2 } from 'lucide-react'

export function DeliveryDashboard() {
  const { 
    packages, 
    isLoading, 
    refreshingIds,
    autoRefreshEnabled,
    nextRefreshIn,
    addPackage, 
    removePackage, 
    refreshPackage, 
    refreshAll,
    clearDelivered,
    toggleAutoRefresh
  } = usePackages()

  const { isWidgetMode, toggleWidgetMode } = useWidgetMode()

  const hasDelivered = packages.some(p => p.status === 'delivered')

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  // Widget mode view
  if (isWidgetMode) {
    return (
      <WidgetView
        packages={packages}
        onRefreshAll={refreshAll}
        onExpand={toggleWidgetMode}
        autoRefreshEnabled={autoRefreshEnabled}
        nextRefreshIn={nextRefreshIn}
        refreshingIds={refreshingIds}
      />
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        onAdd={addPackage}
        onClearDelivered={clearDelivered}
        onRefreshAll={refreshAll}
        hasDelivered={hasDelivered}
        hasPackages={packages.length > 0}
        autoRefreshEnabled={autoRefreshEnabled}
        nextRefreshIn={nextRefreshIn}
        onToggleAutoRefresh={toggleAutoRefresh}
        onToggleWidgetMode={toggleWidgetMode}
      />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        <StatsBar packages={packages} />
        <PackageList
          packages={packages}
          onRefresh={refreshPackage}
          onRemove={removePackage}
          refreshingIds={refreshingIds}
        />
      </main>
      
      <footer className="border-t border-border py-6 mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          Delivery Tracker API 사용 · 데이터는 브라우저에 로컬 저장됩니다
        </div>
      </footer>
    </div>
  )
}
