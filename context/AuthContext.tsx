import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginCredentials, AuthContextType } from '../types';
import { supabaseAuthService } from '../services/supabaseAuthService';
import { supabase } from '../supabaseConfig';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // 1. Initial Load from LocalStorage (Optimistic)
  useEffect(() => {
    const storedUser = localStorage.getItem('viva_mais_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // 2. Real-time Supabase Sync
  // Isso garante que quando o Webhook do Asaas atualizar o status para ACTIVE,
  // o app libera o acesso instantaneamente sem refresh.
  useEffect(() => {
    if (!user?.id) return;

    console.log(`[Auth] Iniciando sincronização em tempo real para: ${user.email}`);

    // Subscrever às mudanças na tabela users para o usuário específico
    const channel = supabase
      .channel(`user-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'users',
          filter: `id=eq.${user.id}`
        },
        (payload) => {
          console.log('[Auth] Dados do usuário atualizados em tempo real:', payload.new);
          const freshData = payload.new as User;
          setUser(freshData);
          localStorage.setItem('viva_mais_user', JSON.stringify(freshData));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]); // Recria o listener apenas se o ID do usuário mudar (login/logout)

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const userData = await supabaseAuthService.login(credentials);
      setUser(userData);
      localStorage.setItem('viva_mais_user', JSON.stringify(userData));
      setShowAuthModal(false);
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: Partial<User>, password: string) => {
    setIsLoading(true);
    try {
      const newUser = await supabaseAuthService.register(userData, password);
      setUser(newUser);
      localStorage.setItem('viva_mais_user', JSON.stringify(newUser));
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    await supabaseAuthService.logout();
    setUser(null);
    localStorage.removeItem('viva_mais_user');
    window.location.hash = '/';
  };

  const updateUser = (updates: Partial<User>) => {
    if (!user) return;
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    // O onSnapshot cuidará da persistência, mas atualizamos localmente para feedback instantâneo se necessário
    localStorage.setItem('viva_mais_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, updateUser, showAuthModal, setShowAuthModal, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};