'use client'

import React from "react"

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { CARRIERS, type CarrierId } from '@/lib/types'

interface AddPackageFormProps {
  onAdd: (trackingNumber: string, carrier: CarrierId, name: string) => void
}

export function AddPackageForm({ onAdd }: AddPackageFormProps) {
  const [open, setOpen] = useState(false)
  const [trackingNumber, setTrackingNumber] = useState('')
  const [carrier, setCarrier] = useState<CarrierId>('kr.cjlogistics')
  const [name, setName] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!trackingNumber.trim()) return
    
    onAdd(trackingNumber.trim(), carrier, name.trim())
    setTrackingNumber('')
    setName('')
    setCarrier('kr.cjlogistics')
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">택배 등록</span>
          <span className="sm:hidden">등록</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>새 택배 등록</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="carrier">택배사</Label>
            <Select value={carrier} onValueChange={(v) => setCarrier(v as CarrierId)}>
              <SelectTrigger id="carrier">
                <SelectValue placeholder="택배사 선택" />
              </SelectTrigger>
              <SelectContent>
                {CARRIERS.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="tracking">운송장 번호</Label>
            <Input
              id="tracking"
              placeholder="운송장 번호 입력"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              className="font-mono"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="name">별칭 (선택)</Label>
            <Input
              id="name"
              placeholder="예: 쿠팡 주문"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              취소
            </Button>
            <Button type="submit" disabled={!trackingNumber.trim()}>
              등록
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
