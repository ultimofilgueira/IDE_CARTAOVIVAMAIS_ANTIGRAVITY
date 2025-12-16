import React from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Lock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const AuthModal: React.FC = () => {
  const { showAuthModal, setShowAuthModal } = useAuth();
  const navigate = useNavigate();

  if (!showAuthModal) return null;

  const handleNavigate = (path: string) => {
    setShowAuthModal(false);
    navigate(path);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={() => setShowAuthModal(false)}
      />

      {/* Modal Content */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 animate-fade-in-up border-t-4 border-[#fc709f]">
        <button 
          onClick={() => setShowAuthModal(false)}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-[#a6d6e6]/20 text-[#134a79] rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-[#134a79] mb-2">Desbloqueie este desconto!</h2>
          <p className="text-gray-600">
            O contato direto com nossos parceiros é exclusivo para membros do <strong>Cartão Viva Mais</strong>.
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => handleNavigate('/login')}
            className="w-full py-3 px-4 bg-[#fc709f] hover:bg-[#e05080] text-white rounded-xl font-semibold shadow-lg shadow-pink-100 transition-all"
          >
            Já sou Cliente (Entrar)
          </button>
          
          <button
            onClick={() => handleNavigate('/register')}
            className="w-full py-3 px-4 bg-white border-2 border-[#a6d6e6] hover:border-[#fc709f] text-[#134a79] rounded-xl font-semibold transition-all"
          >
            Quero ser Cliente (Cadastrar)
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          Ao entrar, você concorda com nossos Termos de Uso e Política de Privacidade.
        </p>
      </div>
    </div>
  );
};