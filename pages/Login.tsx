import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { UserRole } from '../types';
import { Heart, Mail, Lock, ArrowRight, Loader, AlertCircle } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.CLIENT);
  const [error, setError] = useState('');
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  // Clear error when inputs change
  useEffect(() => {
    if (error) setError('');
  }, [email, password, role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Check for mock users attempts
    if (password === '123' || password === '123456') {
        // Just a hint, not a block
        console.warn("Using simple passwords on production auth might fail if not registered.");
    }

    try {
      await login({ email, password, role });
      
      // Redirect based on role
      if (role === UserRole.PARTNER) navigate('/portal');
      else if (role === UserRole.ADMIN) navigate('/admin');
      else navigate('/');
      
    } catch (err: any) {
      setError(err.message || 'Erro ao realizar login');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#a6d6e6]/30 to-[#fc709f]/10 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-white/50 backdrop-blur-sm">
        <div className="p-8">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center justify-center bg-[#fc709f]/10 p-3 rounded-full mb-4">
              <Heart className="w-8 h-8 text-[#fc709f]" fill="currentColor" />
            </Link>
            <h1 className="text-2xl font-bold text-[#134a79]">Bem-vindo de volta!</h1>
            <p className="text-gray-500">Acesse sua conta para continuar</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Falha no login</p>
                <p>{error}</p>
                {error.includes('Email ou senha incorretos') && (
                    <p className="mt-1 text-xs text-red-500">
                        Ainda não criou sua conta? <Link to="/register" className="underline font-bold">Cadastre-se aqui</Link>.
                    </p>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role Selection Tabs */}
            <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
              <button
                type="button"
                onClick={() => setRole(UserRole.CLIENT)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === UserRole.CLIENT ? 'bg-white text-[#134a79] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Cliente
              </button>
              <button
                type="button"
                onClick={() => setRole(UserRole.PARTNER)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === UserRole.PARTNER ? 'bg-white text-[#134a79] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Parceiro
              </button>
              <button
                type="button"
                onClick={() => setRole(UserRole.ADMIN)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === UserRole.ADMIN ? 'bg-white text-[#134a79] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Admin
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#fc709f] focus:border-transparent outline-none transition-all bg-white text-gray-900"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#fc709f] focus:border-transparent outline-none transition-all bg-white text-gray-900"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center text-gray-500 cursor-pointer">
                <input type="checkbox" className="mr-2 rounded border-gray-300 text-[#fc709f] focus:ring-[#fc709f]" />
                Lembrar de mim
              </label>
              <a href="#" className="text-[#fc709f] hover:underline font-medium">Esqueceu a senha?</a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#fc709f] hover:bg-[#e05080] text-white py-3.5 rounded-xl font-bold text-lg shadow-lg shadow-pink-200 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                   <Loader className="w-5 h-5 animate-spin" /> Entrando...
                </>
              ) : (
                <>
                  Entrar <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-gray-500">
            Ainda não tem conta?{' '}
            <Link to="/register" className="text-[#134a79] font-bold hover:underline">
              Cadastre-se grátis
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};