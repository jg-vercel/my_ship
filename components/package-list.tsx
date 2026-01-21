'use client'

import { Package as PackageIcon } from 'lucide-react'
import { PackageCard } from './package-card'
import type { Package } from '@/lib/types'

interface PackageListProps {
  packages: Package[]
  onRefresh: (id: string) => void
  onRemove: (id: string) => void
  refreshingIds: Set<string>
}

export function PackageList({ packages, onRefresh, onRemove, refreshingIds }: PackageListProps) {
  if (packages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
          <PackageIcon className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-1">등록된 택배가 없습니다</h3>
        <p className="text-sm text-muted-foreground">
          상단의 &apos;택배 등록&apos; 버튼을 눌러 택배를 추가해보세요
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {packages.map((pkg) => (
        <PackageCard
          key={pkg.id}
          pkg={pkg}
          onRefresh={onRefresh}
          onRemove={onRemove}
          isRefreshing={refreshingIds.has(pkg.id)}
        />
      ))}
    </div>
  )
}
