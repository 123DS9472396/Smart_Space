import { SupabaseBlock, SupabaseBooking, SupabaseNotification } from './entities'

export type SearchFilters = {
  city?: string
  minArea?: number
  maxArea?: number
  minPrice?: number
  maxPrice?: number
  amenities?: string[]
  availability?: string[]
  type?: string[]
}

export type BookingData = {
  warehouseId: string
  userId: string
  startDate: string
  endDate: string
  totalPrice: number
  status: 'pending' | 'confirmed' | 'cancelled'
  blockchain_tx_id?: string
  spaceRequired: number
}

export type NotificationData = {
  userId: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  read: boolean
  actionUrl?: string
}

export type DatabasePayload<T = SupabaseBlock | SupabaseBooking | SupabaseNotification> = {
  new: T | null
  old: T | null
}
