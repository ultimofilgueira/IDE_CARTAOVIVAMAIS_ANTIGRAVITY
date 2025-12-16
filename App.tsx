import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { AuthModal } from './components/AuthModal';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { PartnerPortal } from './pages/PartnerPortal';
import { Register } from './pages/Register';
import { Profile } from './pages/Profile';
import { Admin } from './pages/Admin';
import { Plans } from './pages/Plans';
import { Checkout } from './pages/Checkout';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900 flex flex-col">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/portal" element={<PartnerPortal />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/plans" element={<Plans />} />
              <Route path="/checkout" element={<Checkout />} />
            </Routes>
          </main>

          <footer className="bg-white border-t border-gray-200 py-8">
            <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
              <p>&copy; {new Date().getFullYear()} Cartão Viva Mais. Todos os direitos reservados.</p>
              <p className="mt-2">souvivamais.com.br</p>
            </div>
          </footer>

          <AuthModal />
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;