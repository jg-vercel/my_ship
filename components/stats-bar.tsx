'use client'

import { Package as PackageIcon, Truck, CheckCircle2, Clock } from 'lucide-react'
import type { Package } from '@/lib/types'

interface StatsBarProps {
  packages: Package[]
}

export function StatsBar({ packages }: StatsBarProps) {
  const total = packages.length
  const delivered = packages.filter(p => p.status === 'delivered').length
  const inTransit = packages.filter(p => ['transit', 'out-for-delivery'].includes(p.status)).length
  const pending = packages.filter(p => ['pending', 'pickup'].includes(p.status)).length

  const stats = [
    { label: '전체', value: total, icon: PackageIcon, color: 'text-foreground' },
    { label: '배송 중', value: inTransit, icon: Truck, color: 'text-status-transit' },
    { label: '대기', value: pending, icon: Clock, color: 'text-status-pending' },
    { label: '완료', value: delivered, icon: CheckCircle2, color: 'text-status-delivered' },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border"
        >
          <stat.icon className={`h-5 w-5 ${stat.color}`} />
          <div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
