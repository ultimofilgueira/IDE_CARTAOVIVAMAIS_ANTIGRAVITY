import React, { useState } from 'react';
import { Partner, SubscriptionStatus, UserRole } from '../types';
import { useAuth } from '../context/AuthContext';
import { MapPin, AlertCircle, Percent, Lock, ChevronLeft, ChevronRight } from 'lucide-react';

interface PartnerCardProps {
  partner: Partner;
}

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

export const PartnerCard: React.FC<PartnerCardProps> = ({ partner }) => {
  const { user, setShowAuthModal } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);

  // Compile all images: Cover Image + Gallery
  const images = [partner.imageUrl, ...(partner.gallery || [])].filter(Boolean);

  const handleContactClick = () => {
    // 1. Not Logged In
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    // 2. Logged In but Inactive
    if (user.role === UserRole.CLIENT && user.status !== SubscriptionStatus.ACTIVE) {
      alert("Sua assinatura está inativa. Regularize para acessar os descontos.");
      return;
    }

    // 3. Logged In and Active (or Partner/Admin)
    const message = `Olá, sou assinante do Viva Mais e gostaria de agendar um horário com desconto.`;
    
    // Limpa o número: remove tudo que não for dígito
    let cleanNumber = partner.whatsappNumber.replace(/\D/g, '');
    
    // Se não tiver código do país (assumindo Brasil e número > 9 dígitos), adiciona 55
    if (cleanNumber.length >= 10 && cleanNumber.length <= 11) {
        cleanNumber = '55' + cleanNumber;
    }

    const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const nextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev + 1) % images.length);
  };

  const prevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col h-full group">
      {/* Discount Badge (Shows Main/Default Discount) */}
      <div className="absolute m-2 md:m-3 z-20">
        <div className="bg-[#134a79] text-white text-[10px] md:text-xs font-bold px-2 py-0.5 md:px-3 md:py-1 rounded-full shadow-sm flex items-center gap-1">
          <Percent className="w-2.5 h-2.5 md:w-3 md:h-3" />
          Até {partner.discountPercentage}% OFF
        </div>
      </div>

      {/* Image / Carousel - VIDEO ASPECT RATIO (16:9) */}
      <div className="w-full aspect-video bg-[#a6d6e6]/20 relative overflow-hidden">
        {images.length > 0 ? (
          <img 
            src={images[currentSlide]} 
            alt={partner.name} 
            className="w-full h-full object-cover transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#a6d6e6]/10 text-gray-400">
             <span className="text-xs">Sem foto</span>
          </div>
        )}

        {/* Slideshow Controls (Only if > 1 image) */}
        {images.length > 1 && (
            <>
                <div className="absolute inset-0 flex items-center justify-between px-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <button 
                        onClick={prevSlide}
                        className="bg-black/30 hover:bg-black/50 text-white p-1 rounded-full backdrop-blur-sm transition-colors"
                    >
                        <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                    <button 
                        onClick={nextSlide}
                        className="bg-black/30 hover:bg-black/50 text-white p-1 rounded-full backdrop-blur-sm transition-colors"
                    >
                        <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                </div>
                {/* Dots */}
                <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1 z-10">
                    {images.map((_, idx) => (
                        <div 
                            key={idx}
                            className={`w-1.5 h-1.5 rounded-full shadow-sm transition-colors ${idx === currentSlide ? 'bg-white' : 'bg-white/50'}`}
                        />
                    ))}
                </div>
            </>
        )}
      </div>

      <div className="p-3 md:p-5 flex-1 flex flex-col">
        {/* Header */}
        <div className="mb-2 md:mb-4">
          <h3 className="text-sm md:text-xl font-bold text-[#134a79] leading-tight mb-0.5 md:mb-1 line-clamp-2">
            {partner.name}
          </h3>
          <p className="text-xs md:text-sm text-[#134a79] font-bold line-clamp-1">
            {partner.specialties.join(', ')}
          </p>
        </div>

        {/* Details - Kept visible but smaller */}
        <div className="space-y-2 md:space-y-3 mb-3 md:mb-6 flex-1">
          <div className="flex items-start gap-1 md:gap-2 text-gray-500 text-[10px] md:text-sm">
            <MapPin className="w-3 h-3 md:w-4 md:h-4 mt-0.5 shrink-0 text-[#a6d6e6]" />
            <span className="line-clamp-2 leading-tight">{partner.address}</span>
          </div>
          <div className="flex flex-wrap gap-1 md:gap-2">
            {partner.services.slice(0, 4).map((svc, i) => (
              <span key={i} className="bg-[#a6d6e6]/20 text-[#134a79] text-[10px] md:text-xs px-1.5 py-0.5 md:px-2 md:py-1 rounded-md whitespace-nowrap flex items-center gap-1 font-medium border border-[#a6d6e6]/30">
                {svc.name}
                {svc.customDiscount && (
                   <span className="bg-[#134a79] text-white px-1 rounded font-bold text-[9px] md:text-[10px]">
                     -{svc.customDiscount}%
                   </span>
                )}
              </span>
            ))}
          </div>
        </div>

        {/* Action Button - Adjusted for small space */}
        <button
          onClick={handleContactClick}
          className={`
            w-full flex items-center justify-center gap-1.5 md:gap-2 py-2 md:py-3 px-2 md:px-4 rounded-lg font-semibold transition-all text-xs md:text-base
            bg-[#134a79] hover:bg-[#0f3b60] text-white shadow-md
          `}
        >
          {!user ? (
            <>
              <Lock className="w-3 h-3 md:w-4 md:h-4" />
              <span>Ver Contato</span>
            </>
          ) : user.status !== SubscriptionStatus.ACTIVE && user.role === UserRole.CLIENT ? (
            <>
              <AlertCircle className="w-3 h-3 md:w-4 md:h-4" />
              <span>Assinatura Pendente</span>
            </>
          ) : (
            <>
              <WhatsappIcon className="w-3 h-3 md:w-4 md:h-4" />
              <span>WhatsApp</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};