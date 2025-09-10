export type SupabaseEntity = Record<string, unknown>;

export interface SupabaseBlock extends SupabaseEntity {
  id: string;
  warehouse_id: string;
  block_number: number;
  row_position: number;
  column_position: number;
  is_available: boolean;
  price_per_day: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface SupabaseBooking extends SupabaseEntity {
  id: string;
  warehouse_id: string;
  seeker_id: string;
  owner_id: string;
  start_date: string;
  end_date: string;
  total_amount: number;
  status: string;
  block_ids: string[];
  space_required: number;
  payment_status: string;
  blockchain_tx_id?: string;
  created_at: string;
  updated_at: string;
}

export interface SupabaseNotification extends SupabaseEntity {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  action_url?: string;
  created_at: string;
  updated_at: string;
}
