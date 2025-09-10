import { supabase } from './supabase';
import type { SupabaseBlock, SupabaseBooking, SupabaseNotification } from '../types/entities';
import { createRealtimeSubscription, type RealtimePayload } from './supabase-realtime';

// Subscription functions
export const subscriptions = {
  subscribeToWarehouseBlocks(warehouseId: string, callback: (payload: RealtimePayload<SupabaseBlock>) => void) {
    return createRealtimeSubscription<SupabaseBlock>(
      supabase, 
      `warehouse-blocks-${warehouseId}`,
      'warehouse_blocks',
      callback,
      `warehouse_id=eq.${warehouseId}`
    );
  },

  subscribeToBookings(userId: string, callback: (payload: RealtimePayload<SupabaseBooking>) => void) {
    return createRealtimeSubscription<SupabaseBooking>(
      supabase,
      `bookings-${userId}`,
      'bookings',
      callback,
      `seeker_id=eq.${userId}`
    );
  },

  subscribeToNotifications(userId: string, callback: (payload: RealtimePayload<SupabaseNotification>) => void) {
    return createRealtimeSubscription<SupabaseNotification>(
      supabase,
      `notifications-${userId}`,
      'notifications',
      callback,
      `user_id=eq.${userId}`
    );
  }
};
