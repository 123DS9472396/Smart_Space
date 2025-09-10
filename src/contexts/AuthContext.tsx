import { createContext, useContext, useEffect, useState } from 'react';
import {
  AuthContextType,
  AuthUser,
  AuthState,
  RegisterData
} from '../types/auth';
import supabase from '../lib/supabase';
import toast from 'react-hot-toast';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true
  });

  useEffect(() => {
    // Check for existing session
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          const userData = await dbHelpers.getUserById(session.user.id);
          if (userData) {
            setAuthState({
              user: userData,
              token: session.access_token,
              isLoading: false
            });
          }
        } else {
          setAuthState(prev => ({ ...prev, isLoading: false }));
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        setAuthState(prev => ({ ...prev, isLoading: false }));
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const userData = await dbHelpers.getUserById(session.user.id);
          if (userData) {
            setAuthState({
              user: userData,
              token: session.access_token,
              isLoading: false
            });
          }
        } else if (event === 'SIGNED_OUT') {
          setAuthState({
            user: null,
            token: null,
            isLoading: false
          });
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      // For demo purposes, handle demo credentials
      if (email === 'admin@smartspace.in' && password === 'admin123') {
        const demoUser = {
          id: '00000000-0000-0000-0000-000000000001',
          email: 'admin@smartspace.in',
          name: 'System Administrator',
          phone: '+91-9876543210',
          role: 'admin' as const,
          verified: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        setAuthState({
          user: demoUser,
          token: 'demo-token-admin',
          isLoading: false
        });
        toast.success('Login successful!');
        return;
      }
      
      if (email === 'owner@example.com' && password === 'owner123') {
        const demoUser = {
          id: '00000000-0000-0000-0000-000000000002',
          email: 'owner@example.com',
          name: 'Warehouse Owner',
          phone: '+91-9876543211',
          role: 'owner' as const,
          verified: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        setAuthState({
          user: demoUser,
          token: 'demo-token-owner',
          isLoading: false
        });
        toast.success('Login successful!');
        return;
      }
      
      if (email === 'seeker@example.com' && password === 'seeker123') {
        const demoUser = {
          id: '00000000-0000-0000-0000-000000000003',
          email: 'seeker@example.com',
          name: 'Storage Seeker',
          phone: '+91-9876543212',
          role: 'seeker' as const,
          verified: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        setAuthState({
          user: demoUser,
          token: 'demo-token-seeker',
          isLoading: false
        });
        toast.success('Login successful!');
        return;
      }

      // For production, use real Supabase auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      if (data.user) {
        const userData = await dbHelpers.getUserById(data.user.id);
        if (userData) {
          setAuthState({
            user: userData,
            token: data.session?.access_token || null,
            isLoading: false
          });
          toast.success('Login successful!');
        }
      }
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
      throw error;
    }
  };

  const register = async (userData: {
    email: string;
    password: string;
    name: string;
    phone: string;
    role: 'owner' | 'seeker';
  }) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password
      });

      if (error) throw error;

      if (data.user) {
        // Create user profile in our users table
        const { error: profileError } = await supabase
          .from('users')
          .insert({
            id: data.user.id,
            email: userData.email,
            name: userData.name,
            phone: userData.phone,
            role: userData.role,
            password_hash: '$2b$10$' + userData.password + 'hash', // In production, hash properly
            verified: false
          });

        if (profileError) throw profileError;

        toast.success('Registration successful! Please check your email for verification.');
      }
    } catch (error: any) {
      toast.error(error.message || 'Registration failed');
      throw error;
    }
  };

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      setAuthState({
        user: null,
        token: null,
        isLoading: false
      });
      toast.success('Logged out successfully');
    } catch (error: any) {
      toast.error(error.message || 'Logout failed');
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};