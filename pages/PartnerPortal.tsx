import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { UserRole, SubscriptionStatus, User, Partner } from '../types';
import { Search, ShieldCheck, XCircle, RefreshCcw, UserCog, Lock, Save, MapPin, Phone, Image, Plus, X, Percent, Trash2, Camera, Upload, Tag, Crop } from 'lucide-react';
import { authService } from '../services/authService';
import { subscriptionService } from '../services/subscriptionService';
import { ImageCropper } from '../components/ImageCropper';

const formatPhoneNumber = (value: string) => {
    const onlyNums = value.replace(/\D/g, "");
    if (onlyNums.length > 11) {
        return value.substring(0, value.length - 1);
    }
    return onlyNums
        .replace(/^(\d{2})(\d)/g, "($1) $2")
        .replace(/(\d)(\d{4})$/, "$1-$2");
};

export const PartnerPortal: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'validator' | 'profile' | 'dashboard'>('validator');
  const [dashboardStats, setDashboardStats] = useState<any>(null);

  // Validator
  const [cpf, setCpf] = useState('');
  const [resultUser, setResultUser] = useState<User | null>(null);
  const [searchStatus, setSearchStatus] = useState<'idle' | 'loading' | 'found' | 'not_found'>('idle');

  // Profile
  const [partnerData, setPartnerData] = useState<Partner | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Inputs de Tags
  const [specialtyInput, setSpecialtyInput] = useState('');
  
  // Inputs de Serviços
  const [serviceInput, setServiceInput] = useState('');
  const [serviceDiscountInput, setServiceDiscountInput] = useState('');
  
  // Upload & Crop States
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]); 
  
  // Cropper State
  const [showCropper, setShowCropper] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [cropTarget, setCropTarget] = useState<'cover' | 'gallery'>('cover');

  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    if (activeTab === 'dashboard') {
        subscriptionService.getPartnerDashboardData().then(setDashboardStats);
    } else if (activeTab === 'profile') {
      setIsLoadingProfile(true);
      subscriptionService.getPartnerProfile(user.id).then(data => {
        setPartnerData(data);
        setIsLoadingProfile(false);
      });
    }
  }, [activeTab, user]);

  if (!user || user.role !== UserRole.PARTNER) return <Navigate to="/" />;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cpf.length < 5) return;
    setSearchStatus('loading');
    setResultUser(null);
    try {
      const found = await authService.getUserByCpf(cpf);
      found ? (setResultUser(found), setSearchStatus('found')) : setSearchStatus('not_found');
    } catch { setSearchStatus('not_found'); }
  };

  const handleAddSpecialty = () => {
    if (!specialtyInput.trim() || !partnerData) return;
    setPartnerData(prev => prev ? ({ ...prev, specialties: [...prev.specialties, specialtyInput.trim()] }) : null);
    setSpecialtyInput('');
  };

  const handleAddService = () => {
    if (!serviceInput.trim() || !partnerData) return;
    const discount = serviceDiscountInput ? Number(serviceDiscountInput) : undefined;
    setPartnerData(prev => prev ? ({ 
        ...prev, 
        services: [...prev.services, { name: serviceInput.trim(), customDiscount: discount }] 
    }) : null);
    setServiceInput('');
    setServiceDiscountInput('');
  };

  const handleRemoveTag = (type: 'specialties' | 'services', index: number) => {
    if (!partnerData) return;
    setPartnerData(prev => prev ? ({ ...prev, [type]: prev[type].filter((_, i) => i !== index) }) : null);
  };

  // --- 1. SELEÇÃO DO ARQUIVO PARA RECORTE ---
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, target: 'cover' | 'gallery') => {
    const file = e.target.files?.[0];
    if (!file || !partnerData) return;

    if (target === 'gallery') {
         const currentGallery = partnerData.gallery || [];
         if (currentGallery.length + galleryFiles.length >= 10) {
             alert("Limite de 10 fotos atingido.");
             return;
         }
    }

    const reader = new FileReader();
    reader.addEventListener('load', () => {
        setCropImageSrc(reader.result?.toString() || null);
        setCropTarget(target);
        setShowCropper(true);
    });
    reader.readAsDataURL(file);
    e.target.value = ''; // Reset input to allow selecting same file again
  };

  // --- 2. FINALIZAÇÃO DO RECORTE ---
  const handleCropComplete = (croppedBlob: Blob) => {
      if (!partnerData) return;

      // Cria URL de visualização
      const previewUrl = URL.createObjectURL(croppedBlob);
      
      // Converte Blob para File (para upload)
      const fileName = `crop_${Date.now()}.jpg`;
      const croppedFile = new File([croppedBlob], fileName, { type: 'image/jpeg' });

      if (cropTarget === 'cover') {
          setCoverFile(croppedFile);
          setPartnerData(prev => prev ? ({ ...prev, imageUrl: previewUrl }) : null);
      } else {
          setGalleryFiles(prev => [...prev, croppedFile]);
          setPartnerData(prev => prev ? ({ 
              ...prev, 
              gallery: [...(prev.gallery || []), previewUrl] 
          }) : null);
      }
      
      setShowCropper(false);
      setCropImageSrc(null);
  };

  const handleRemoveImage = (index: number) => {
    if (!partnerData) return;
    const gallery = partnerData.gallery || [];
    const urlToRemove = gallery[index];

    if (urlToRemove && urlToRemove.startsWith('blob:')) {
        let httpCount = 0;
        for(let i=0; i<index; i++) {
            if(gallery[i] && !gallery[i].startsWith('blob:')) httpCount++;
        }
        
        const fileIndex = index - httpCount;
        if (fileIndex >= 0 && fileIndex < galleryFiles.length) {
            setGalleryFiles(prev => prev.filter((_, i) => i !== fileIndex));
        }
    }

    setPartnerData(prev => prev ? ({
        ...prev,
        gallery: gallery.filter((_, i) => i !== index)
    }) : null);
  };

  const handleSaveProfile = async () => {
    if (!partnerData) return;
    setIsSaving(true);
    try {
      const existingHttpGallery = (partnerData.gallery || []).filter(url => url && !url.startsWith('blob:'));
      
      let currentImage = partnerData.imageUrl;
      if (currentImage && currentImage.startsWith('blob:')) currentImage = '';

      const dataToProcess = {
          ...partnerData,
          imageUrl: currentImage,
          gallery: existingHttpGallery
      };

      await subscriptionService.updatePartnerProfile(dataToProcess, coverFile, galleryFiles);
      
      setCoverFile(null);
      setGalleryFiles([]);
      
      const freshData = await subscriptionService.getPartnerProfile(user.id);
      setPartnerData(freshData);
      
      alert('Perfil salvo com sucesso!');
    } catch (error: any) {
      alert(`Erro: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {showCropper && cropImageSrc && (
          <ImageCropper 
            imageSrc={cropImageSrc}
            aspect={16 / 9} // Força 16:9 para tudo
            title={cropTarget === 'cover' ? 'Ajustar Foto de Capa (16:9)' : 'Ajustar Foto da Galeria (16:9)'}
            onCancel={() => setShowCropper(false)}
            onCropComplete={handleCropComplete}
          />
      )}

      <div className="max-w-4xl mx-auto">
        <div className="flex space-x-2 mb-6 bg-white p-1 rounded-xl shadow-sm inline-flex overflow-x-auto max-w-full">
           <button onClick={() => setActiveTab('validator')} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === 'validator' ? 'bg-[#fc709f] text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}><ShieldCheck className="w-4 h-4" /> Validador</button>
           <button onClick={() => setActiveTab('dashboard')} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === 'dashboard' ? 'bg-[#fc709f] text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}><RefreshCcw className="w-4 h-4" /> Dashboard</button>
           <button onClick={() => setActiveTab('profile')} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === 'profile' ? 'bg-[#fc709f] text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}><UserCog className="w-4 h-4" /> Meu Perfil</button>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-[#a6d6e6]/30">
          <div className="bg-[#fc709f] p-6 flex items-center gap-3">
             <div className="bg-white/20 p-2 rounded-lg">
                {activeTab === 'dashboard' && <RefreshCcw className="text-white w-8 h-8" />}
                {activeTab === 'validator' && <ShieldCheck className="text-white w-8 h-8" />}
                {activeTab === 'profile' && <UserCog className="text-white w-8 h-8" />}
             </div>
             <div>
               <h1 className="text-2xl font-bold text-white">
                 {activeTab === 'dashboard' ? 'Visão Geral' : activeTab === 'validator' ? 'Validador' : 'Edição de Perfil'}
               </h1>
             </div>
          </div>

          <div className="p-8">
             {activeTab === 'dashboard' && dashboardStats && (
                <div className="space-y-8 animate-fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                            <h3 className="text-gray-500 font-bold mb-2">Clientes Atendidos</h3>
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-extrabold text-[#fc709f]">{dashboardStats.totalValidations}</span>
                                <span className="text-gray-400 text-sm">este mês</span>
                            </div>
                        </div>
                        <div className="bg-[#a6d6e6]/10 p-6 rounded-xl border border-[#a6d6e6]/20">
                            <h3 className="text-gray-700 font-bold mb-2">Economia Gerada</h3>
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-extrabold text-[#134a79]">R$ {dashboardStats.totalSaved.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
             )}

            {activeTab === 'validator' && (
              <>
                {searchStatus !== 'found' && (
                  <div className="max-w-md mx-auto">
                    <form onSubmit={handleSearch} className="mb-8">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Digite o CPF</label>
                      <div className="flex gap-2">
                        <input type="text" value={cpf} onChange={(e) => setCpf(e.target.value)} placeholder="000.000.000-00" className="flex-1 block w-full rounded-lg border-gray-300 border p-3 focus:ring-[#fc709f] shadow-sm text-lg bg-white" />
                        <button type="submit" disabled={searchStatus === 'loading'} className="bg-[#fc709f] text-white px-6 py-3 rounded-lg font-bold hover:bg-[#e05080] flex items-center gap-2 shadow-md">
                          {searchStatus === 'loading' ? <RefreshCcw className="animate-spin w-5 h-5"/> : <Search className="w-5 h-5" />} Buscar
                        </button>
                      </div>
                    </form>
                    {searchStatus === 'not_found' && (
                      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-center gap-3"><XCircle className="text-red-500 w-6 h-6" /><span className="font-bold text-red-700">Cliente não encontrado</span></div>
                    )}
                  </div>
                )}
                {searchStatus === 'found' && resultUser && (
                  <div className="animate-fade-in text-center">
                    <div className={`inline-block px-8 py-3 rounded-full text-xl font-black mb-8 shadow-sm tracking-wide ${resultUser.status === SubscriptionStatus.ACTIVE ? 'bg-green-100 text-green-700 border-2 border-green-500' : 'bg-red-100 text-red-700 border-2 border-red-500'}`}>
                      {resultUser.status === SubscriptionStatus.ACTIVE ? 'ATIVO ✅' : 'INATIVO ❌'}
                    </div>
                    <div className="flex flex-col md:flex-row gap-8 items-center justify-center bg-gray-50 p-8 rounded-xl border border-gray-200">
                      <img src={resultUser.photoUrl} alt="Foto" className="w-48 h-48 rounded-full object-cover border-4 border-white shadow-lg" />
                      <div className="text-left space-y-3">
                        <h2 className="text-3xl font-bold text-gray-800">{resultUser.name}</h2>
                        <p className="text-xl font-mono text-gray-700">{resultUser.cpf}</p>
                      </div>
                    </div>
                    <div className="mt-8 flex justify-center">
                      <button onClick={() => { setCpf(''); setSearchStatus('idle'); setResultUser(null); }} className="text-gray-500 hover:text-[#fc709f] font-medium flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg">
                        <RefreshCcw className="w-4 h-4" /> Nova consulta
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {activeTab === 'profile' && partnerData && (
              <div className="space-y-6 animate-fade-in">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                        <input type="text" className="w-full border border-gray-300 rounded-lg p-3 bg-white" value={partnerData.name} onChange={e => setPartnerData({...partnerData, name: e.target.value})} />
                    </div>
                    <div className="col-span-2">
                         <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
                         <input type="text" className="w-full border border-gray-300 rounded-lg p-3 bg-white" value={partnerData.address} onChange={e => setPartnerData({...partnerData, address: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
                        <input type="text" className="w-full border border-gray-300 rounded-lg p-3 bg-white" value={partnerData.whatsappNumber} onChange={e => setPartnerData({...partnerData, whatsappNumber: formatPhoneNumber(e.target.value)})} maxLength={15} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Desconto Padrão (%) <Lock className="w-3 h-3 inline"/></label>
                        <input type="number" disabled className="w-full bg-gray-100 border border-gray-200 rounded-lg p-3 text-gray-500 font-bold" value={partnerData.discountPercentage} />
                        <p className="text-[10px] text-gray-400 mt-1">Este é o desconto aplicado a serviços sem valor específico.</p>
                    </div>

                    <div className="col-span-2">
                         <label className="block text-sm font-medium text-gray-700 mb-1">Foto de Capa</label>
                         <p className="text-xs text-gray-500 mb-2">Dimensão Obrigatória: <strong>1280x720px</strong> (Proporção 16:9)</p>
                         <div className="flex items-center gap-4 bg-white p-3 border border-gray-300 rounded-lg">
                            <div className="h-24 w-40 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200 relative group">
                                {partnerData.imageUrl ? <img src={partnerData.imageUrl} className="w-full h-full object-cover" /> : <div className="flex items-center justify-center h-full text-gray-400"><Image className="w-6 h-6"/></div>}
                            </div>
                            <div className="flex-1">
                                <input type="file" ref={coverInputRef} onChange={(e) => handleFileSelect(e, 'cover')} accept="image/*" className="hidden" />
                                <button onClick={() => coverInputRef.current?.click()} className="text-sm bg-gray-100 text-gray-700 px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-200 transition-colors flex items-center gap-2"><Camera className="w-4 h-4" /> Alterar Foto</button>
                            </div>
                         </div>
                    </div>
                </div>

                <div className="pt-4 border-t border-gray-100">
                    <div className="flex justify-between items-center mb-2">
                        <div>
                             <label className="block text-sm font-medium text-gray-700">Galeria ({ (partnerData.gallery || []).length }/10)</label>
                             <p className="text-[10px] text-gray-400">Dimensão Obrigatória: <strong>1280x720px</strong> (Proporção 16:9)</p>
                        </div>
                        <input type="file" ref={galleryInputRef} onChange={(e) => handleFileSelect(e, 'gallery')} accept="image/*" className="hidden" />
                        <button onClick={() => galleryInputRef.current?.click()} disabled={(partnerData.gallery || []).length >= 10} className="bg-[#fc709f]/10 text-[#fc709f] px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1 disabled:opacity-50"><Plus className="w-4 h-4" /> Adicionar</button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {(partnerData.gallery || []).map((img, idx) => (
                            <div key={idx} className="relative group aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                                <img src={img} className="w-full h-full object-cover" />
                                <button onClick={() => handleRemoveImage(idx)} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-3 h-3" /></button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-6 pt-4 border-t border-gray-100">
                     {/* Especialidades */}
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Especialidades</label>
                        <div className="flex gap-2 mb-2">
                            <input 
                                type="text" 
                                className="flex-1 border rounded-lg p-2 text-sm bg-white" 
                                placeholder="Ex: Cardiologia, Odontopediatria..."
                                value={specialtyInput} 
                                onChange={e => setSpecialtyInput(e.target.value)} 
                                onKeyDown={e => e.key === 'Enter' && handleAddSpecialty()} 
                            />
                            <button onClick={handleAddSpecialty} className="bg-gray-100 hover:bg-gray-200 px-3 rounded-lg transition-colors"><Plus className="w-4 h-4" /></button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {partnerData.specialties.map((tag, idx) => (
                                <span key={idx} className="bg-[#a6d6e6]/20 text-gray-700 px-2 py-1 rounded text-xs flex items-center gap-1">
                                    {tag} 
                                    <button onClick={() => handleRemoveTag('specialties', idx)}><X className="w-3 h-3 hover:text-red-500" /></button>
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Serviços com Desconto Específico */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Procedimentos & Descontos</label>
                        <div className="flex gap-2 mb-2">
                            <input 
                                type="text" 
                                className="flex-[2] border rounded-lg p-2 text-sm bg-white" 
                                placeholder="Nome do procedimento (ex: Raio-X)"
                                value={serviceInput} 
                                onChange={e => setServiceInput(e.target.value)} 
                            />
                             <div className="relative w-24">
                                <input 
                                    type="number" 
                                    className="w-full border rounded-lg p-2 text-sm bg-white pr-6" 
                                    placeholder="%"
                                    value={serviceDiscountInput} 
                                    onChange={e => setServiceDiscountInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleAddService()} 
                                />
                                <span className="absolute right-2 top-2 text-gray-400 text-xs font-bold">%</span>
                             </div>
                            <button onClick={handleAddService} className="bg-gray-100 hover:bg-gray-200 px-3 rounded-lg transition-colors"><Plus className="w-4 h-4" /></button>
                        </div>
                        <p className="text-xs text-gray-400 mb-3">Deixe a porcentagem em branco para usar o desconto padrão da clínica.</p>
                        
                        <div className="flex flex-wrap gap-2">
                            {partnerData.services.map((svc, idx) => (
                                <span key={idx} className="bg-white border border-[#a6d6e6]/50 text-gray-700 pl-2 pr-1 py-1 rounded-md text-xs flex items-center gap-2 shadow-sm">
                                    <span className="font-medium">{svc.name}</span>
                                    {svc.customDiscount ? (
                                        <span className="bg-[#fc709f] text-white px-1.5 py-0.5 rounded text-[10px] font-bold">
                                            -{svc.customDiscount}%
                                        </span>
                                    ) : (
                                        <span className="bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded text-[10px] font-medium">
                                            Padrão
                                        </span>
                                    )}
                                    <button onClick={() => handleRemoveTag('services', idx)} className="ml-1 p-0.5 hover:bg-gray-100 rounded-full">
                                        <X className="w-3 h-3 text-gray-400 hover:text-red-500" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="pt-6 border-t border-gray-200 flex justify-end">
                  <button onClick={handleSaveProfile} disabled={isSaving} className="bg-[#fc709f] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#e05080] transition-all flex items-center gap-2 shadow-lg">
                    {isSaving ? <><RefreshCcw className="w-5 h-5 animate-spin" /> Salvando...</> : <><Save className="w-5 h-5" /> Salvar</>}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};