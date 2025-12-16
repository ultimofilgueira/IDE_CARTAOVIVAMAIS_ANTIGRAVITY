import React, { useState, useEffect } from 'react';
import { subscriptionService } from '../services/subscriptionService';
import { Partner } from '../types';
import { PartnerCard } from '../components/PartnerCard';
import { Search, ArrowRight, CheckCircle, UserPlus, MapPin, Wallet, MessageCircle, Loader } from 'lucide-react';
import { Link } from 'react-router-dom';

const WhatsappIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

const SubscriptionCTA = () => (
  <div className="w-full max-w-sm md:max-w-md mx-auto animate-fade-in-up">
    <div className="bg-white p-4 sm:p-5 md:p-6 rounded-2xl shadow-xl overflow-hidden relative border-2 border-[#a6d6e6]/50 flex flex-col items-center text-center">
       {/* Decorative bg */}
       <div className="absolute top-0 right-0 w-32 h-32 bg-[#a6d6e6]/20 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
       <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#fc709f]/10 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none"></div>

       <div className="relative z-10 w-full flex flex-col items-center">
            <div className="mb-4">
                <span className="block text-[#134a79] text-xs font-bold uppercase tracking-wider mb-1 opacity-70">Planos a partir de</span>
                <div className="flex items-baseline justify-center">
                  <span className="block text-4xl md:text-5xl font-extrabold text-[#134a79] tracking-tight">R$ 24,90</span>
                  <span className="text-lg md:text-xl text-[#fc709f] font-bold ml-1">/mês</span>
                </div>
            </div>
            
            <Link 
              to="/plans" 
              className="bg-[#fc709f] text-white hover:bg-[#e05080] px-6 py-3 md:py-3.5 rounded-xl font-bold text-base md:text-lg flex items-center justify-center gap-2 shadow-lg hover:shadow-pink-200 transition-all hover:scale-105 w-full group mb-4"
            >
              Quero Assinar Agora <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>
         
         <div className="text-xs font-medium flex flex-wrap justify-center items-center gap-3 text-gray-500 pt-2 border-t border-gray-100 w-full">
            <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-[#134a79]" /> Sem carência</span>
            <span className="text-gray-300">•</span>
            <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-[#134a79]" /> Cancelamento grátis</span>
         </div>
       </div>
    </div>
  </div>
);

const HowItWorksSection = () => (
  <section className="bg-white py-8 md:py-16 px-4 border-b border-gray-100">
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-6 md:mb-12">
        <h2 className="text-xl md:text-3xl font-extrabold text-[#134a79]">Como funciona o Viva Mais?</h2>
        <p className="mt-2 md:mt-4 text-sm md:text-lg text-gray-500">Economize na sua saúde em apenas 3 passos simples</p>
      </div>

      <div className="grid grid-cols-3 gap-2 md:gap-8 relative">
        {/* Connector Line (Desktop) */}
        <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-[#a6d6e6] -z-10"></div>

        {/* Step 1 */}
        <div className="flex flex-col items-center text-center group">
          <div className="w-14 h-14 md:w-24 md:h-24 bg-[#a6d6e6]/10 border-2 border-[#a6d6e6] rounded-full flex items-center justify-center mb-3 md:mb-6 shadow-sm group-hover:bg-[#a6d6e6]/20 transition-colors relative">
            <span className="absolute top-0 right-0 bg-[#fc709f] text-white w-5 h-5 text-xs md:w-8 md:h-8 md:text-base rounded-full flex items-center justify-center font-bold border-2 md:border-4 border-white">1</span>
            <UserPlus className="w-6 h-6 md:w-10 md:h-10 text-[#134a79]" />
          </div>
          <h3 className="text-xs md:text-xl font-bold text-[#134a79] mb-1 md:mb-2">Faça sua Assinatura</h3>
          <p className="text-[10px] md:text-base text-gray-500 leading-tight md:leading-relaxed max-w-xs">
            Escolha o plano ideal e cadastre-se.
          </p>
        </div>

        {/* Step 2 */}
        <div className="flex flex-col items-center text-center group">
          <div className="w-14 h-14 md:w-24 md:h-24 bg-[#a6d6e6]/10 border-2 border-[#a6d6e6] rounded-full flex items-center justify-center mb-3 md:mb-6 shadow-sm group-hover:bg-[#a6d6e6]/20 transition-colors relative">
            <span className="absolute top-0 right-0 bg-[#fc709f] text-white w-5 h-5 text-xs md:w-8 md:h-8 md:text-base rounded-full flex items-center justify-center font-bold border-2 md:border-4 border-white">2</span>
            <MapPin className="w-6 h-6 md:w-10 md:h-10 text-[#134a79]" />
          </div>
          <h3 className="text-xs md:text-xl font-bold text-[#134a79] mb-1 md:mb-2">Encontre um Parceiro</h3>
          <p className="text-[10px] md:text-base text-gray-500 leading-tight md:leading-relaxed max-w-xs">
            Busque clínicas próximas a você.
          </p>
        </div>

        {/* Step 3 */}
        <div className="flex flex-col items-center text-center group">
          <div className="w-14 h-14 md:w-24 md:h-24 bg-[#a6d6e6]/10 border-2 border-[#a6d6e6] rounded-full flex items-center justify-center mb-3 md:mb-6 shadow-sm group-hover:bg-[#a6d6e6]/20 transition-colors relative">
            <span className="absolute top-0 right-0 bg-[#fc709f] text-white w-5 h-5 text-xs md:w-8 md:h-8 md:text-base rounded-full flex items-center justify-center font-bold border-2 md:border-4 border-white">3</span>
            <Wallet className="w-6 h-6 md:w-10 md:h-10 text-[#134a79]" />
          </div>
          <h3 className="text-xs md:text-xl font-bold text-[#134a79] mb-1 md:mb-2">Apresente e Economize</h3>
          <p className="text-[10px] md:text-base text-gray-500 leading-tight md:leading-relaxed max-w-xs">
            Ganhe o desconto na hora.
          </p>
        </div>
      </div>
    </div>
  </section>
);

export const Home: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  // Load partners from Firestore on mount
  useEffect(() => {
    const loadPartners = async () => {
      try {
        const data = await subscriptionService.getAllPartners();
        setPartners(data);
      } catch (e) {
        console.error("Failed to load partners", e);
      } finally {
        setLoading(false);
      }
    };
    loadPartners();
  }, []);

  const filteredPartners = partners.filter(partner => 
    partner.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    partner.specialties.some(s => s.toLowerCase().includes(searchTerm.toLowerCase())) ||
    partner.services.some(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-12 md:pb-20">
      {/* Hero Section */}
      <div className="bg-[#9bcfe5] md:bg-[#a6d6e6] py-10 md:py-20 px-4 relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
             <div className="absolute right-0 top-0 bg-white w-[500px] h-[500px] rounded-full blur-3xl -mr-40 -mt-40 opacity-40"></div>
             <div className="absolute left-0 bottom-0 bg-[#fc709f] w-[600px] h-[600px] rounded-full blur-3xl -ml-20 -mb-40 opacity-20"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10 px-2 md:px-0">
          
          {/* Main Title */}
          <h1 className="mb-8">
            <span className="block text-center text-2xl md:text-6xl font-extrabold text-[#134a79] tracking-tight leading-tight">
              Saúde de qualidade em <span className="text-[#fc709f]">Oeiras</span>
              <br className="hidden md:block" />
              <br className="md:hidden" />
              por um preço que cabe
              <br className="md:hidden" />
              {' '}no seu bolso.
            </span>
          </h1>

          <p className="text-[#134a79]/80 text-sm md:text-2xl mb-8 md:mb-12 font-medium leading-relaxed max-w-3xl mx-auto text-center">
            Economize até 50% em consultas, exames e farmácias. <br className="hidden md:block"/> Assine o Viva Mais e tenha acesso imediato.
          </p>
          
          <SubscriptionCTA />
        </div>
      </div>

      {/* How It Works Section */}
      <HowItWorksSection />

      {/* Partners Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Partners Header & Search */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-6 md:mb-8 gap-4 md:gap-6 border-b border-gray-200 pb-4 md:pb-6">
          <div className="text-center md:text-left w-full md:w-auto">
             <h2 className="text-2xl md:text-3xl font-bold text-[#134a79] border-l-4 border-[#fc709f] pl-3 inline-block md:block">
               Parceiros em Destaque
             </h2>
             <p className="text-gray-500 mt-2 text-sm md:text-base">Encontre clínicas e laboratórios próximos a você</p>
          </div>
          
          <div className="relative w-full md:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-4 py-3 bg-white rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-[#fc709f] focus:border-transparent transition-all shadow-sm"
              placeholder="Buscar por clínica, laboratório..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
                <Loader className="w-10 h-10 text-[#fc709f] animate-spin mb-4" />
                <p className="text-gray-500">Carregando parceiros...</p>
            </div>
        ) : filteredPartners.length > 0 ? (
          /* GRID: grid-cols-2 on mobile with smaller gap */
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-6">
            {filteredPartners.map(partner => (
              <PartnerCard key={partner.id} partner={partner} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="bg-[#a6d6e6]/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-[#fc709f]" />
            </div>
            <p className="text-gray-500 text-lg">Nenhum parceiro encontrado.</p>
            {partners.length === 0 && (
                <p className="text-sm text-gray-400 mt-2">A lista de parceiros está vazia no momento.</p>
            )}
            {searchTerm && (
                <button 
                onClick={() => setSearchTerm('')}
                className="mt-4 text-[#fc709f] font-medium hover:underline"
                >
                Limpar filtros
                </button>
            )}
          </div>
        )}

        {/* Bottom Call to Action Section */}
        <div className="mt-10 md:mt-10 mb-8 md:mb-12 text-center max-w-4xl mx-auto px-4">
           <h2 className="text-2xl md:text-4xl font-extrabold text-[#134a79] mb-6 md:mb-8 tracking-tight">
             Comece a cuidar da sua saúde hoje
           </h2>
           <div className="flex justify-center">
              <SubscriptionCTA />
           </div>
           
           <div className="mt-8 md:mt-10">
              <a 
                href="https://wa.me/5511999999999" 
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white border border-emerald-100 shadow-sm inline-flex items-center justify-center gap-3 text-[#128c7e] font-medium hover:bg-gray-50 px-6 py-3 rounded-full transition-all hover:shadow-md text-sm md:text-base w-full max-w-sm mx-auto group border-t border-emerald-100"
              >
                 <div className="bg-[#25D366] p-1.5 rounded-full flex-shrink-0 group-hover:scale-110 transition-transform shadow-sm">
                    <WhatsappIcon className="w-5 h-5 text-white" />
                 </div>
                 Precisa de ajuda? Fale com nosso suporte no WhatsApp
              </a>
           </div>
        </div>

      </div>
    </div>
  );
};