import { User as SupabaseUser } from '@supabase/supabase-js';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: 'admin' | 'owner' | 'seeker';
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
}

export interface AuthError {
  message: string;
  status?: number;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  phone: string;
  role: 'owner' | 'seeker';
}

export interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}
