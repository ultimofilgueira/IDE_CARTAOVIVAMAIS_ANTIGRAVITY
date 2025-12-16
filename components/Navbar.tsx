import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, X, LogOut, ShieldCheck, Stethoscope } from 'lucide-react';
import { UserRole } from '../types';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = React.useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path ? "text-[#fc709f] font-bold" : "text-[#134a79] hover:text-[#fc709f] font-medium";

  // Helper to determine profile link destination based on role
  const getProfileLink = () => {
      if (user?.role === UserRole.PARTNER) return "/portal";
      if (user?.role === UserRole.ADMIN) return "/admin";
      return "/profile";
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50 border-b border-[#a6d6e6]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-[#fc709f] p-1.5 rounded-lg shadow-sm">
                <Heart className="h-6 w-6 text-white" fill="currentColor" />
              </div>
              <span className="font-bold text-xl tracking-tight text-[#134a79]">
                Viva<span className="text-[#fc709f]">Mais</span>
              </span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className={isActive('/')}>Parceiros</Link>
            <Link to="/plans" className={isActive('/plans')}>Planos</Link>
            
            {user?.role === UserRole.PARTNER && (
               <Link to="/portal" className={`flex items-center gap-1 ${isActive('/portal')}`}>
                 <Stethoscope className="w-4 h-4" />
                 Portal do Parceiro
               </Link>
            )}

            {user?.role === UserRole.ADMIN && (
               <Link to="/admin" className={`flex items-center gap-1 ${isActive('/admin')}`}>
                 <ShieldCheck className="w-4 h-4" />
                 Admin
               </Link>
            )}

            {user ? (
              <div className="flex items-center gap-4 pl-4 border-l border-gray-200">
                <Link to={getProfileLink()} className="flex items-center gap-2">
                  <img src={user.photoUrl} alt="Profile" className="w-8 h-8 rounded-full border border-[#fc709f] object-cover" />
                  <span className="text-sm font-bold text-[#134a79] max-w-[100px] truncate">{user.name}</span>
                </Link>
                <button 
                  onClick={logout}
                  className="p-2 text-gray-400 hover:text-[#fc709f] transition-colors"
                  title="Sair"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-[#134a79] hover:text-[#fc709f] font-bold">Entrar</Link>
                <Link to="/plans" className="bg-[#fc709f] hover:bg-[#e05080] text-white px-5 py-2 rounded-full font-bold transition-all shadow-md hover:shadow-lg text-sm">
                  Assinar Agora
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-[#134a79] hover:text-[#fc709f]">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link to="/" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-[#134a79] hover:text-[#fc709f] hover:bg-[#a6d6e6]/10">Parceiros</Link>
            <Link to="/plans" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-[#134a79] hover:text-[#fc709f] hover:bg-[#a6d6e6]/10">Planos</Link>
            
            {user && (
              <>
                <Link 
                  to={getProfileLink()} 
                  onClick={() => setIsOpen(false)} 
                  className="block px-3 py-2 rounded-md text-base font-medium text-[#134a79] hover:text-[#fc709f] hover:bg-[#a6d6e6]/10"
                >
                   {user.role === UserRole.CLIENT ? 'Meu Perfil' : 'Minha Conta'}
                </Link>
                {user.role === UserRole.PARTNER && (
                  <Link to="/portal" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-[#134a79] hover:bg-[#a6d6e6]/20">Portal do Parceiro</Link>
                )}
                 {user.role === UserRole.ADMIN && (
                  <Link to="/admin" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-[#134a79] hover:bg-[#a6d6e6]/20">Admin</Link>
                )}
                <button onClick={() => { logout(); setIsOpen(false); }} className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-[#fc709f] hover:bg-red-50">Sair</button>
              </>
            )}

            {!user && (
              <div className="mt-4 flex flex-col gap-2 p-2">
                <Link to="/login" onClick={() => setIsOpen(false)} className="w-full text-center py-2 border border-[#a6d6e6] rounded-lg text-[#134a79] font-bold hover:text-[#fc709f]">Entrar</Link>
                <Link to="/plans" onClick={() => setIsOpen(false)} className="w-full text-center py-2 bg-[#fc709f] text-white rounded-lg font-bold">Assinar Agora</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};