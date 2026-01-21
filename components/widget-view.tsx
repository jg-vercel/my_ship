'use client'

import { Package as PackageIcon, RefreshCw, Maximize2, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import type { Package } from '@/lib/types'
import { getStatusColor, getStatusProgress } from '@/lib/delivery-utils'
import { cn } from '@/lib/utils'

interface WidgetViewProps {
  packages: Package[]
  onRefreshAll: () => void
  onExpand: () => void
  autoRefreshEnabled: boolean
  nextRefreshIn: number
  refreshingIds: Set<string>
}

export function WidgetView({ 
  packages, 
  onRefreshAll, 
  onExpand,
  autoRefreshEnabled,
  nextRefreshIn,
  refreshingIds
}: WidgetViewProps) {
  const isRefreshing = refreshingIds.size > 0
  const activePackages = packages.filter(p => p.status !== 'delivered')
  const deliveredCount = packages.filter(p => p.status === 'delivered').length

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-background p-3 flex flex-col">
      {/* Compact Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <PackageIcon className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-sm text-foreground">택배 조회</span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onRefreshAll}
            disabled={isRefreshing}
          >
            <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onExpand}
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Auto-refresh indicator */}
      {autoRefreshEnabled && packages.length > 0 && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3">
          <Clock className="h-3 w-3" />
          <span>자동 새로고침: {formatTime(nextRefreshIn)}</span>
        </div>
      )}

      {/* Package List */}
      <div className="flex-1 space-y-2 overflow-y-auto">
        {packages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <PackageIcon className="w-8 h-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">등록된 택배 없음</p>
          </div>
        ) : (
          <>
            {activePackages.map((pkg) => (
              <div
                key={pkg.id}
                className="p-3 rounded-lg bg-card border border-border"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm text-foreground truncate">{pkg.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{pkg.trackingNumber}</p>
                  </div>
                  <Badge className={cn('text-xs shrink-0', getStatusColor(pkg.status))}>
                    {pkg.statusText}
                  </Badge>
                </div>
                <Progress value={getStatusProgress(pkg.status)} className="h-1.5" />
                {pkg.steps.length > 0 && (
                  <p className="text-xs text-muted-foreground mt-2 truncate">
                    {pkg.steps[0].location} · {pkg.steps[0].status}
                  </p>
                )}
              </div>
            ))}
            
            {deliveredCount > 0 && (
              <div className="text-center py-2 text-xs text-muted-foreground">
                배송완료 {deliveredCount}건
              </div>
            )}
          </>
        )}
      </div>

      {/* Stats Footer */}
      {packages.length > 0 && (
        <div className="flex justify-around pt-3 border-t border-border mt-3 text-center">
          <div>
            <p className="text-lg font-bold text-foreground">{packages.length}</p>
            <p className="text-xs text-muted-foreground">전체</p>
          </div>
          <div>
            <p className="text-lg font-bold text-status-transit">{packages.filter(p => p.status === 'in_transit').length}</p>
            <p className="text-xs text-muted-foreground">배송중</p>
          </div>
          <div>
            <p className="text-lg font-bold text-status-delivered">{deliveredCount}</p>
            <p className="text-xs text-muted-foreground">완료</p>
          </div>
        </div>
      )}
    </div>
  )
}
