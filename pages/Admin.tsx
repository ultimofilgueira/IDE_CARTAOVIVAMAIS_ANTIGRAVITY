import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { UserRole, AdminDashboardStats, Transaction, Partner } from '../types';
import { subscriptionService } from '../services/subscriptionService';
import { LayoutDashboard, Users, Briefcase, TrendingUp, AlertCircle, Search, DollarSign, Edit, Trash2, Plus, X, Save, Image, Percent, MapPin, Phone, Loader, Upload, Camera, RefreshCcw, Check, Tag, Stethoscope } from 'lucide-react';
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

interface PartnerFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (partner: Partner, coverFile: File | null, galleryFiles: File[]) => Promise<void>;
    initialData: Partner | null;
}

const PartnerFormModal: React.FC<PartnerFormModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
    const [formData, setFormData] = useState<Partner>({
        id: '',
        name: '',
        address: '',
        whatsappNumber: '',
        discountPercentage: 10,
        imageUrl: '',
        specialties: [],
        services: [],
        gallery: []
    });
    
    // Upload & Crop States
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
    
    // Cropper State
    const [showCropper, setShowCropper] = useState(false);
    const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
    const [cropTarget, setCropTarget] = useState<'cover' | 'gallery'>('cover');
    
    const [saveStatus, setSaveStatus] = useState<'idle' | 'uploading' | 'saving' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const [specialtyInput, setSpecialtyInput] = useState('');
    const [serviceInput, setServiceInput] = useState('');
    const [serviceDiscountInput, setServiceDiscountInput] = useState<string>('');
    
    const coverInputRef = useRef<HTMLInputElement>(null);
    const galleryInputRef = useRef<HTMLInputElement>(null);
    const isMounted = useRef(false);

    useEffect(() => {
        isMounted.current = true;
        return () => { isMounted.current = false; };
    }, []);

    useEffect(() => {
        if (isOpen) {
            setSaveStatus('idle');
            setErrorMessage('');
            setCoverFile(null);
            setGalleryFiles([]);

            if (initialData) {
                setFormData({ ...initialData });
            } else {
                setFormData({
                    id: '', // Deixa vazio para o Service gerar um ID real do Firestore
                    name: '',
                    address: '',
                    whatsappNumber: '',
                    discountPercentage: 10,
                    imageUrl: '',
                    specialties: [],
                    services: [],
                    gallery: []
                });
            }
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleAddSpecialty = () => {
        if (!specialtyInput.trim()) return;
        setFormData(prev => ({ ...prev, specialties: [...(prev.specialties || []), specialtyInput.trim()] }));
        setSpecialtyInput('');
    };

    const handleAddService = () => {
        if (!serviceInput.trim()) return;
        const discount = serviceDiscountInput ? Number(serviceDiscountInput) : undefined;
        setFormData(prev => ({ ...prev, services: [...(prev.services || []), { name: serviceInput.trim(), customDiscount: discount }] }));
        setServiceInput('');
        setServiceDiscountInput('');
    };

    const handleRemoveTag = (type: 'specialties' | 'services', index: number) => {
        setFormData(prev => ({ ...prev, [type]: (prev[type] || []).filter((_, i) => i !== index) }));
    };
    
    // --- LÓGICA DE RECORTE ---
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, target: 'cover' | 'gallery') => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (target === 'gallery') {
            const currentGallery = formData.gallery || [];
            if (currentGallery.length + galleryFiles.length >= 10) { alert("Limite de 10 fotos."); return; }
        }

        const reader = new FileReader();
        reader.addEventListener('load', () => {
            setCropImageSrc(reader.result?.toString() || null);
            setCropTarget(target);
            setShowCropper(true);
        });
        reader.readAsDataURL(file);
        e.target.value = ''; 
    };

    const handleCropComplete = (croppedBlob: Blob) => {
        const previewUrl = URL.createObjectURL(croppedBlob);
        const fileName = `crop_${Date.now()}.jpg`;
        const croppedFile = new File([croppedBlob], fileName, { type: 'image/jpeg' });

        if (cropTarget === 'cover') {
            setCoverFile(croppedFile);
            setFormData(prev => ({ ...prev, imageUrl: previewUrl }));
        } else {
            setGalleryFiles(prev => [...prev, croppedFile]);
            setFormData(prev => ({ ...prev, gallery: [...(prev.gallery || []), previewUrl] }));
        }
        setShowCropper(false);
        setCropImageSrc(null);
    };

    const handleRemoveGalleryImage = (index: number) => {
        const gallery = formData.gallery || [];
        const urlToRemove = gallery[index];

        if (urlToRemove && urlToRemove.startsWith('blob:')) {
            let httpCount = 0;
            for(let i=0; i<index; i++) if(!gallery[i].startsWith('blob:')) httpCount++;
            const fileIndex = index - httpCount;
            if (fileIndex >= 0 && fileIndex < galleryFiles.length) {
                setGalleryFiles(prev => prev.filter((_, i) => i !== fileIndex));
            }
        }
        setFormData(prev => ({ ...prev, gallery: gallery.filter((_, i) => i !== index) }));
    };
    
    const handleLocalSave = async () => {
        if (!formData.name) { alert("Nome obrigatório"); return; }
        setSaveStatus('uploading');
        setErrorMessage('');
        
        try {
            const existingHttpGallery = (formData.gallery || []).filter(url => url && !url.startsWith('blob:'));
            
            let currentImage = formData.imageUrl;
            if (currentImage && currentImage.startsWith('blob:')) currentImage = '';

            const dataToProcess = { 
                ...formData, 
                imageUrl: currentImage,
                gallery: existingHttpGallery 
            };

            await onSave(dataToProcess, coverFile, galleryFiles);
            if (isMounted.current) setSaveStatus('success');
        } catch (error: any) {
            console.error(error);
            if (isMounted.current) {
                setSaveStatus('error');
                setErrorMessage(error.message || "Erro ao salvar.");
            }
        } 
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
             {showCropper && cropImageSrc && (
                <ImageCropper 
                    imageSrc={cropImageSrc}
                    aspect={16 / 9} // Força 16:9
                    title={cropTarget === 'cover' ? 'Recortar Capa (16:9)' : 'Recortar Galeria (16:9)'}
                    onCancel={() => setShowCropper(false)}
                    onCropComplete={handleCropComplete}
                />
            )}

            <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
                    <h3 className="text-xl font-bold text-gray-900">{initialData ? 'Editar Parceiro' : 'Novo Parceiro'}</h3>
                    <button onClick={onClose} disabled={saveStatus === 'uploading' || saveStatus === 'saving'} className="text-gray-500 hover:text-gray-700 disabled:opacity-50"><X className="w-6 h-6" /></button>
                </div>
                <div className="p-6 space-y-6">
                    {saveStatus === 'error' && <div className="bg-red-50 text-red-600 p-4 rounded-lg flex items-center gap-2 text-sm"><AlertCircle className="w-5 h-5" /> <p>{errorMessage}</p></div>}
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Nome</label><input type="text" className="w-full border rounded-lg p-2.5 bg-white" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} disabled={saveStatus !== 'idle' && saveStatus !== 'error'} /></div>
                        <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label><input type="text" className="w-full border rounded-lg p-2.5 bg-white" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} disabled={saveStatus !== 'idle' && saveStatus !== 'error'} /></div>
                        <div className="col-span-1"><label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label><input type="text" className="w-full border rounded-lg p-2.5 bg-white" value={formData.whatsappNumber} onChange={e => setFormData({...formData, whatsappNumber: formatPhoneNumber(e.target.value)})} maxLength={15} disabled={saveStatus !== 'idle' && saveStatus !== 'error'} /></div>
                        <div className="col-span-1"><label className="block text-sm font-medium text-gray-700 mb-1">Desconto Padrão (%)</label><input type="number" className="w-full border rounded-lg p-2.5 bg-white" value={formData.discountPercentage} onChange={e => setFormData({...formData, discountPercentage: Number(e.target.value)})} disabled={saveStatus !== 'idle' && saveStatus !== 'error'} /></div>
                        
                        <div className="col-span-2">
                             <label className="block text-sm font-medium text-gray-700 mb-1">Foto de Capa</label>
                             <p className="text-xs text-gray-500 mb-2">Recomendado: <strong>1280x720px</strong> (Proporção 16:9)</p>
                             <div className="flex items-center gap-4 bg-white p-3 border border-gray-300 rounded-lg">
                                <div className="h-24 w-40 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200">{formData.imageUrl ? <img src={formData.imageUrl} className="w-full h-full object-cover" /> : <div className="flex items-center justify-center h-full text-gray-400"><Image className="w-6 h-6"/></div>}</div>
                                <div className="flex-1">
                                    <input type="file" ref={coverInputRef} onChange={(e) => handleFileSelect(e, 'cover')} accept="image/*" className="hidden" disabled={saveStatus !== 'idle' && saveStatus !== 'error'} />
                                    <button onClick={() => coverInputRef.current?.click()} disabled={saveStatus !== 'idle' && saveStatus !== 'error'} className="text-sm bg-gray-50 text-gray-700 px-4 py-2 rounded-lg border border-gray-300"><Upload className="w-4 h-4 inline" /> {formData.imageUrl ? 'Alterar' : 'Carregar'}</button>
                                </div>
                             </div>
                        </div>
                    </div>
                    
                    <div className="border-t border-gray-100 pt-4">
                        <div className="flex justify-between items-center mb-2">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Galeria ({ (formData.gallery || []).length }/10)</label>
                                <p className="text-[10px] text-gray-400">Recomendado: <strong>1280x720px</strong> (Proporção 16:9)</p>
                            </div>
                            <input type="file" ref={galleryInputRef} onChange={(e) => handleFileSelect(e, 'gallery')} accept="image/*" className="hidden" disabled={saveStatus !== 'idle' && saveStatus !== 'error'} />
                            <button onClick={() => galleryInputRef.current?.click()} disabled={(formData.gallery || []).length >= 10 || (saveStatus !== 'idle' && saveStatus !== 'error')} className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1 disabled:opacity-50"><Plus className="w-4 h-4" /> Adicionar</button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {(formData.gallery || []).map((img, idx) => (
                                <div key={idx} className="relative group aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200"><img src={img} className="w-full h-full object-cover" /><button onClick={() => handleRemoveGalleryImage(idx)} disabled={saveStatus !== 'idle' && saveStatus !== 'error'} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-4 h-4" /></button></div>
                            ))}
                        </div>
                    </div>

                    {/* SEÇÃO ESPECIALIDADES */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Especialidades</label>
                        <div className="flex gap-2 mb-2">
                             <input type="text" className="flex-1 border rounded-lg p-2 text-sm bg-white" placeholder="Cardiologia, Pediatria..." value={specialtyInput} onChange={e => setSpecialtyInput(e.target.value)} disabled={saveStatus !== 'idle' && saveStatus !== 'error'} />
                             <button onClick={handleAddSpecialty} disabled={saveStatus !== 'idle' && saveStatus !== 'error'} className="bg-gray-100 px-4 rounded-lg"><Plus className="w-4 h-4" /></button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {(formData.specialties || []).map((tag, idx) => (
                                <span key={idx} className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs flex items-center gap-1">
                                    {tag} <button onClick={() => handleRemoveTag('specialties', idx)} disabled={saveStatus !== 'idle' && saveStatus !== 'error'}><X className="w-3 h-3" /></button>
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* SEÇÃO SERVIÇOS COM DESCONTO */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Procedimentos & Descontos</label>
                        <div className="flex gap-2 mb-2">
                            <input 
                                type="text" 
                                className="flex-[2] border rounded-lg p-2 text-sm bg-white" 
                                placeholder="Nome (Ex: Consulta, Raio-X)" 
                                value={serviceInput} 
                                onChange={e => setServiceInput(e.target.value)} 
                                disabled={saveStatus !== 'idle' && saveStatus !== 'error'}
                            />
                            <div className="relative w-24">
                                <input 
                                    type="number" 
                                    className="w-full border rounded-lg p-2 text-sm bg-white pr-6" 
                                    placeholder="%" 
                                    value={serviceDiscountInput} 
                                    onChange={e => setServiceDiscountInput(e.target.value)} 
                                    disabled={saveStatus !== 'idle' && saveStatus !== 'error'}
                                />
                                <span className="absolute right-2 top-2 text-gray-400 text-xs font-bold">%</span>
                            </div>
                            <button onClick={handleAddService} disabled={saveStatus !== 'idle' && saveStatus !== 'error'} className="bg-gray-100 px-4 rounded-lg"><Plus className="w-4 h-4" /></button>
                        </div>
                        <p className="text-xs text-gray-400 mb-2">Se deixar a % vazia, será usado o desconto padrão.</p>
                        
                        <div className="flex flex-wrap gap-2">
                            {(formData.services || []).map((svc, idx) => (
                                <span key={idx} className="bg-white border border-gray-200 text-gray-700 pl-2 pr-1 py-1 rounded-md text-xs flex items-center gap-2 shadow-sm">
                                    <span className="font-medium">{svc.name}</span>
                                    {svc.customDiscount ? (
                                        <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                            -{svc.customDiscount}%
                                        </span>
                                    ) : (
                                        <span className="bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded text-[10px] font-medium">
                                            Padrão
                                        </span>
                                    )}
                                    <button onClick={() => handleRemoveTag('services', idx)} disabled={saveStatus !== 'idle' && saveStatus !== 'error'} className="ml-1 p-0.5 hover:bg-gray-100 rounded-full">
                                        <X className="w-3 h-3 text-gray-400 hover:text-red-500" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>

                </div>
                <div className="p-6 border-t border-gray-100 flex justify-end gap-3 sticky bottom-0 bg-white">
                    <button onClick={onClose} disabled={saveStatus === 'uploading' || saveStatus === 'saving'} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg disabled:opacity-50">Cancelar</button>
                    <button onClick={handleLocalSave} disabled={saveStatus === 'uploading' || saveStatus === 'saving' || saveStatus === 'success'} className={`px-6 py-2 text-white font-bold rounded-lg flex items-center gap-2 ${saveStatus === 'success' ? 'bg-green-600' : 'bg-emerald-600'} disabled:opacity-70`}>{saveStatus === 'uploading' || saveStatus === 'saving' ? <RefreshCcw className="animate-spin w-4 h-4" /> : <Save className="w-4 h-4" />} {saveStatus === 'success' ? 'Salvo!' : 'Salvar'}</button>
                </div>
            </div>
        </div>
    );
};

const FinancialView: React.FC = () => {
    const [stats, setStats] = useState<AdminDashboardStats | null>(null);

    useEffect(() => {
        subscriptionService.getAdminDashboardData().then(setStats);
    }, []);

    if (!stats) return <div className="p-8 text-center"><Loader className="animate-spin w-8 h-8 text-gray-400 mx-auto" /></div>;

    return (
        <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-800">Financeiro</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Receita Total (Est.)</p>
                            <h3 className="text-2xl font-bold text-gray-900">R$ {stats.totalRevenue.toFixed(2)}</h3>
                        </div>
                        <div className="p-2 bg-green-50 rounded-lg text-green-600"><DollarSign className="w-5 h-5" /></div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-sm font-medium text-gray-500">MRR</p>
                            <h3 className="text-2xl font-bold text-gray-900">R$ {stats.mrr.toFixed(2)}</h3>
                        </div>
                         <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><TrendingUp className="w-5 h-5" /></div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                     <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Assinantes Ativos</p>
                            <h3 className="text-2xl font-bold text-gray-900">{stats.activeSubscribers}</h3>
                        </div>
                        <div className="p-2 bg-purple-50 rounded-lg text-purple-600"><Users className="w-5 h-5" /></div>
                    </div>
                </div>
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                     <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Churn Rate</p>
                            <h3 className="text-2xl font-bold text-gray-900">{stats.churnRate}%</h3>
                        </div>
                        <div className="p-2 bg-red-50 rounded-lg text-red-600"><TrendingUp className="w-5 h-5 transform rotate-180" /></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const PartnersView: React.FC = () => {
    const [partners, setPartners] = useState<Partner[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPartner, setEditingPartner] = useState<Partner | null>(null);

    const loadPartners = async () => {
        setLoading(true);
        try { const data = await subscriptionService.getAllPartners(); setPartners(data); } catch (error) { console.error(error); } finally { setLoading(false); }
    };

    useEffect(() => { loadPartners(); }, []);

    const handleSave = async (partnerData: Partner, coverFile: File | null, galleryFiles: File[]) => {
        await subscriptionService.updatePartnerProfile(partnerData, coverFile, galleryFiles);
        setIsModalOpen(false);
        loadPartners();
    };

    return (
        <div className="bg-white shadow rounded-lg overflow-hidden animate-fade-in">
            <div className="px-4 py-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center"><h3 className="text-lg font-medium text-gray-900">Parceiros</h3><button onClick={() => { setEditingPartner(null); setIsModalOpen(true); }} className="text-xs bg-emerald-600 text-white px-3 py-2 rounded-md flex items-center gap-1"><Plus className="w-3 h-3" /> Novo</button></div>
            <div className="overflow-x-auto">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">Carregando...</div> 
                ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Parceiro</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contato & Local</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Especialidades</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Oferta</th>
                                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Ações</span></th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {partners.map((p) => (
                                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-10 w-10 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 flex-shrink-0">
                                                {p.imageUrl ? <img className="h-full w-full object-cover" src={p.imageUrl} /> : <Image className="w-5 h-5 text-gray-400 m-auto mt-2.5" />}
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-bold text-gray-900">{p.name}</div>
                                                <div className="text-xs text-gray-400 font-mono">ID: {p.id.substring(0,6)}...</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-gray-900 flex items-center gap-1.5 mb-1">
                                            <Phone className="w-3.5 h-3.5 text-gray-400" />
                                            {p.whatsappNumber || <span className="text-gray-400 italic">Sem telefone</span>}
                                        </div>
                                        <div className="text-xs text-gray-500 flex items-start gap-1.5 max-w-[200px]">
                                            <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                                            <span className="truncate" title={p.address}>{p.address || 'Sem endereço'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                                            {(p.specialties && p.specialties.length > 0) ? p.specialties.slice(0, 3).map((spec, idx) => (
                                                <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">
                                                    {spec}
                                                </span>
                                            )) : <span className="text-xs text-gray-400 italic">Nenhuma</span>}
                                            {(p.specialties?.length || 0) > 3 && (
                                                <span className="text-xs text-gray-400">+{p.specialties.length - 3}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex flex-col gap-1">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#fc709f]/10 text-[#fc709f] w-fit">
                                                <Percent className="w-3 h-3 mr-1" /> {p.discountPercentage}% OFF
                                            </span>
                                            <span className="text-xs text-gray-500 flex items-center gap-1">
                                                <Stethoscope className="w-3 h-3" /> {(p.services?.length || 0)} procedimentos
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => { setEditingPartner(p); setIsModalOpen(true); }} className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 p-2 rounded-lg hover:bg-indigo-100 transition-colors">
                                            <Edit className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
            <PartnerFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} initialData={editingPartner} />
        </div>
    );
};

export const Admin: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'finance' | 'users' | 'partners'>('finance');
    if (!user || user.role !== UserRole.ADMIN) return <Navigate to="/" />;
    return (
        <div className="min-h-[calc(100vh-64px)] bg-gray-100 flex flex-col md:flex-row">
            <aside className="w-full md:w-64 bg-white border-r border-gray-200 md:min-h-full p-4"><nav className="space-y-1"><button onClick={() => setActiveTab('finance')} className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg ${activeTab === 'finance' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600'}`}><LayoutDashboard className="w-5 h-5" /> Dashboard</button><button onClick={() => setActiveTab('partners')} className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg ${activeTab === 'partners' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600'}`}><Briefcase className="w-5 h-5" /> Parceiros</button></nav></aside>
            <main className="flex-1 p-8 overflow-y-auto">{activeTab === 'finance' && <FinancialView />}{activeTab === 'partners' && <PartnersView />}</main>
        </div>
    );
};