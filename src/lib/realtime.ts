import { createClient, SupabaseClient, RealtimeChannel } from '@supabase/supabase-js';

export type DatabaseChanges<T> = {
  old: T | null;
  new: T | null;
};

export function subscribeToChanges<T>(
  supabase: SupabaseClient,
  channelName: string,
  tableName: string,
  filter?: string,
  onUpdate?: (changes: DatabaseChanges<T>) => void
): RealtimeChannel {
  const channel = supabase.channel(channelName);

  if (onUpdate) {
    channel.on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: tableName,
      filter: filter,
    }, (payload: { old: T | null; new: T | null }) => {
      onUpdate({
        old: payload.old,
        new: payload.new
      });
    });
  }

  return channel.subscribe();
}
