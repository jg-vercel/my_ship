import { NextRequest, NextResponse } from 'next/server'

const DELIVERY_TRACKER_API = 'https://apis.tracker.delivery/carriers'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const carrierId = searchParams.get('carrierId')
  const trackingNumber = searchParams.get('trackingNumber')

  if (!carrierId || !trackingNumber) {
    return NextResponse.json(
      { error: '택배사 ID와 운송장 번호가 필요합니다.' },
      { status: 400 }
    )
  }

  try {
    const apiUrl = `${DELIVERY_TRACKER_API}/${carrierId}/tracks/${trackingNumber}`
    
    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/json',
      },
      cache: 'no-store'
    })

    const responseText = await response.text()

    if (!response.ok) {
      const errorBody = responseText ? JSON.parse(responseText) : {}
      
      if (response.status === 404) {
        return NextResponse.json(
          { error: errorBody.message || '운송장 정보를 찾을 수 없습니다. 운송장 번호와 택배사를 확인해주세요.' },
          { status: 404 }
        )
      }
      throw new Error(`API Error: ${response.status}`)
    }

    const data = JSON.parse(responseText)
    return NextResponse.json(data)
  } catch (error) {
    console.error('Delivery tracking error:', error)
    return NextResponse.json(
      { error: '배송 조회 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.' },
      { status: 500 }
    )
  }
}
