import type { DeliveryStatus, Package, TrackingStep, DeliveryTrackerResponse } from './types'

// Map API status to our status
export function mapApiStatus(statusId: string): { status: DeliveryStatus; statusText: string } {
  const statusMap: Record<string, { status: DeliveryStatus; statusText: string }> = {
    'information_received': { status: 'pending', statusText: '접수 완료' },
    'at_pickup': { status: 'pickup', statusText: '상품 인수' },
    'in_transit': { status: 'transit', statusText: '배송 중' },
    'out_for_delivery': { status: 'out-for-delivery', statusText: '배송 출발' },
    'delivered': { status: 'delivered', statusText: '배송 완료' },
  }
  
  return statusMap[statusId] || { status: 'transit', statusText: '배송 중' }
}

// Parse API response to our format
export function parseTrackingResponse(data: DeliveryTrackerResponse): {
  status: DeliveryStatus
  statusText: string
  steps: TrackingStep[]
} {
  const { status, statusText } = mapApiStatus(data.state.id)
  
  const steps: TrackingStep[] = data.progresses.map(progress => ({
    status: progress.status.text,
    location: progress.location.name,
    time: formatDateTime(progress.time),
    description: progress.description
  })).reverse() // Most recent first
  
  return {
    status,
    statusText,
    steps
  }
}

function formatDateTime(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleString('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function getStatusColor(status: DeliveryStatus): string {
  const colors: Record<DeliveryStatus, string> = {
    'pending': 'bg-status-pending text-background',
    'pickup': 'bg-status-pickup text-background',
    'transit': 'bg-status-transit text-background',
    'out-for-delivery': 'bg-status-transit text-background',
    'delivered': 'bg-status-delivered text-background'
  }
  return colors[status]
}

export function getStatusProgress(status: DeliveryStatus): number {
  const progress: Record<DeliveryStatus, number> = {
    'pending': 10,
    'pickup': 25,
    'transit': 50,
    'out-for-delivery': 75,
    'delivered': 100
  }
  return progress[status]
}

export function savePackages(packages: Package[]): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('packages', JSON.stringify(packages))
  }
}

export function loadPackages(): Package[] {
  if (typeof window !== 'undefined') {
    const data = localStorage.getItem('packages')
    return data ? JSON.parse(data) : []
  }
  return []
}
