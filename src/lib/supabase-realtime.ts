import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import type { RealtimePostgresChangesPayload } from '@supabase/realtime-js';

export interface RealtimePayload<T extends Record<string, unknown>> {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  table: string;
  schema: string;
  commit_timestamp: string;
  errors: null | string[];
  new: T | null;
  old: T | null;
}

export function createRealtimeSubscription<T extends Record<string, unknown>>(
  supabase: SupabaseClient,
  channelName: string,
  tableName: string,
  callback: (payload: RealtimePayload<T>) => void,
  filter?: string
): RealtimeChannel {
  const channel = supabase.channel(channelName);

  channel
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: tableName,
        filter: filter,
      },
      (payload) => {
        callback(payload as unknown as RealtimePayload<T>);
      }
    )
    .subscribe();

  return channel;
}
