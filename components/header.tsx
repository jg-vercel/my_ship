'use client'

import { Package, Trash2, RefreshCw, Clock, Minimize2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { AddPackageForm } from './add-package-form'
import type { CarrierId } from '@/lib/types'

interface HeaderProps {
  onAdd: (trackingNumber: string, carrier: CarrierId, name: string) => void
  onClearDelivered: () => void
  onRefreshAll: () => void
  hasDelivered: boolean
  hasPackages: boolean
  autoRefreshEnabled: boolean
  nextRefreshIn: number
  onToggleAutoRefresh: () => void
  onToggleWidgetMode: () => void
}

export function Header({ 
  onAdd, 
  onClearDelivered, 
  onRefreshAll, 
  hasDelivered, 
  hasPackages,
  autoRefreshEnabled,
  nextRefreshIn,
  onToggleAutoRefresh,
  onToggleWidgetMode
}: HeaderProps) {
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Package className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">택배 조회</h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                모든 배송 현황을 한눈에
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Auto-refresh toggle */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/50">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">자동 새로고침</span>
              <Switch
                checked={autoRefreshEnabled}
                onCheckedChange={onToggleAutoRefresh}
                className="scale-75"
              />
              {autoRefreshEnabled && hasPackages && (
                <span className="text-xs font-mono text-primary">{formatTime(nextRefreshIn)}</span>
              )}
            </div>

            {/* Widget mode button */}
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 bg-transparent"
              onClick={onToggleWidgetMode}
              title="위젯 모드"
            >
              <Minimize2 className="h-4 w-4" />
            </Button>

            {hasPackages && (
              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-muted-foreground bg-transparent"
                onClick={onRefreshAll}
              >
                <RefreshCw className="h-4 w-4" />
                <span className="hidden sm:inline">새로고침</span>
              </Button>
            )}
            {hasDelivered && (
              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-muted-foreground bg-transparent"
                onClick={onClearDelivered}
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">완료 삭제</span>
              </Button>
            )}
            <AddPackageForm onAdd={onAdd} />
          </div>
        </div>

        {/* Mobile auto-refresh toggle */}
        <div className="flex md:hidden items-center justify-between mt-3 pt-3 border-t border-border">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">자동 새로고침</span>
          </div>
          <div className="flex items-center gap-2">
            {autoRefreshEnabled && hasPackages && (
              <span className="text-xs font-mono text-primary">{formatTime(nextRefreshIn)}</span>
            )}
            <Switch
              checked={autoRefreshEnabled}
              onCheckedChange={onToggleAutoRefresh}
              className="scale-90"
            />
          </div>
        </div>
      </div>
    </header>
  )
}
