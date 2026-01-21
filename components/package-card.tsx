'use client'

import { useState } from 'react'
import { MapPin, Clock, RefreshCw, Trash2, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import type { Package } from '@/lib/types'
import { getStatusColor, getStatusProgress } from '@/lib/delivery-utils'
import { cn } from '@/lib/utils'

interface PackageCardProps {
  pkg: Package
  onRefresh: (id: string) => void
  onRemove: (id: string) => void
  isRefreshing?: boolean
}

export function PackageCard({ pkg, onRefresh, onRemove, isRefreshing = false }: PackageCardProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <Card className="overflow-hidden transition-all hover:border-primary/50">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="secondary" className="text-xs shrink-0">
                {pkg.carrier}
              </Badge>
              <Badge className={cn('text-xs shrink-0', pkg.error ? 'bg-destructive text-destructive-foreground' : getStatusColor(pkg.status))}>
                {pkg.error ? '조회 실패' : pkg.statusText}
              </Badge>
            </div>
            <h3 className="font-semibold text-foreground truncate">{pkg.name}</h3>
            <p className="text-sm text-muted-foreground font-mono">{pkg.trackingNumber}</p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onRefresh(pkg.id)}
              disabled={isRefreshing}
            >
              <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
              <span className="sr-only">새로고침</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => onRemove(pkg.id)}
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">삭제</span>
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Error Message */}
        {pkg.error && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-destructive" />
            <p className="text-sm text-destructive">{pkg.error}</p>
          </div>
        )}

        {/* Progress Bar */}
        {!pkg.error && (
          <div className="space-y-2">
            <Progress value={getStatusProgress(pkg.status)} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>접수</span>
              <span>배송중</span>
              <span>완료</span>
            </div>
          </div>
        )}

        {/* Info Grid */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4 shrink-0" />
          <span className="truncate">최근 업데이트: {pkg.lastUpdate}</span>
        </div>

        {/* Latest Step */}
        {pkg.steps.length > 0 && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-secondary/50">
            <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="font-medium text-sm">{pkg.steps[0].status}</p>
              <p className="text-xs text-muted-foreground">{pkg.steps[0].location} · {pkg.steps[0].time}</p>
              {pkg.steps[0].description && (
                <p className="text-xs text-muted-foreground mt-1">{pkg.steps[0].description}</p>
              )}
            </div>
          </div>
        )}

        {/* Expandable Timeline */}
        {pkg.steps.length > 1 && (
          <>
            <Button
              variant="ghost"
              className="w-full justify-between text-muted-foreground"
              onClick={() => setExpanded(!expanded)}
            >
              <span>배송 상세 내역 ({pkg.steps.length}건)</span>
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>

            {expanded && (
              <div className="space-y-1 pt-2 border-t border-border">
                {pkg.steps.map((step, i) => (
                  <div key={i} className="flex gap-3 py-2">
                    <div className="flex flex-col items-center">
                      <div className={cn(
                        'w-2 h-2 rounded-full mt-1.5',
                        i === 0 ? 'bg-primary' : 'bg-muted-foreground/50'
                      )} />
                      {i < pkg.steps.length - 1 && (
                        <div className="w-px flex-1 bg-border my-1" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={cn(
                          'font-medium text-sm',
                          i === 0 ? 'text-foreground' : 'text-muted-foreground'
                        )}>{step.status}</span>
                        <span className="text-xs text-muted-foreground shrink-0">{step.time}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{step.location}</p>
                      {step.description && (
                        <p className="text-xs text-muted-foreground">{step.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
