export type DeliveryStatus = 'pending' | 'pickup' | 'transit' | 'out-for-delivery' | 'delivered'

export interface TrackingStep {
  status: string
  location: string
  time: string
  description: string
}

export interface Package {
  id: string
  trackingNumber: string
  carrier: string
  carrierId: string
  name: string
  status: DeliveryStatus
  statusText: string
  lastUpdate: string
  estimatedDelivery?: string
  steps: TrackingStep[]
  createdAt: string
  error?: string
}

// Delivery Tracker API carrier IDs
export const CARRIERS = [
  { id: 'kr.cjlogistics', name: 'CJ대한통운', color: '#D4A017' },
  { id: 'kr.hanjin', name: '한진택배', color: '#FF6B35' },
  { id: 'kr.lotte', name: '롯데택배', color: '#E31C5F' },
  { id: 'kr.epost', name: '우체국택배', color: '#F47920' },
  { id: 'kr.logen', name: '로젠택배', color: '#00A9E0' },
  { id: 'kr.kdexp', name: '경동택배', color: '#003DA5' },
  { id: 'kr.cupost', name: 'CU편의점택배', color: '#8B5CF6' },
  { id: 'kr.cvsnet', name: 'GS편의점택배', color: '#10B981' },
  { id: 'kr.daesin', name: '대신택배', color: '#6366F1' },
  { id: 'kr.chunilps', name: '천일택배', color: '#EC4899' },
] as const

export type CarrierId = typeof CARRIERS[number]['id']

// Delivery Tracker API Response Types
export interface DeliveryTrackerResponse {
  carrier: {
    id: string
    name: string
    tel: string
  }
  from: {
    name: string | null
    time: string
  }
  to: {
    name: string | null
    time: string
  }
  progresses: {
    time: string
    status: {
      id: string
      text: string
    }
    location: {
      name: string
    }
    description: string
  }[]
  state: {
    id: string
    text: string
  }
}
