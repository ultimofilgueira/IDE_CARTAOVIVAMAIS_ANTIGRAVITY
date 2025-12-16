import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { Camera, CreditCard, User as UserIcon, Calendar, FileText, AlertTriangle, CheckCircle, TrendingUp, Tag, Activity, Edit, Save, X, Clock, Loader } from 'lucide-react';
import { subscriptionService } from '../services/subscriptionService';
import { Invoice, SubscriptionStatus, Plan, UsageHistoryItem, UserRole } from '../types';
import { MOCK_PLANS } from '../constants';

export const Profile: React.FC = () => {
    const { user, updateUser } = useAuth();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [usageHistory, setUsageHistory] = useState<UsageHistoryItem[]>([]);
    const [loadingAction, setLoadingAction] = useState(false);

    // Editing State
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        name: '',
        email: '',
        photoUrl: ''
    });
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (user && user.role === UserRole.CLIENT) {
            subscriptionService.getInvoices(user.id).then(setInvoices);
            subscriptionService.getUsageHistory(user.id).then(setUsageHistory);

            // Initialize form
            setEditForm({
                name: user.name,
                email: user.email,
                photoUrl: user.photoUrl
            });
        }
    }, [user]);

    if (!user) return <Navigate to="/login" />;

    // Redirect non-client roles (except ADMIN - they can view their profile)
    if (user.role === UserRole.PARTNER) {
        return <Navigate to="/portal" />;
    }

    const currentPlan = MOCK_PLANS.find(p => p.id === user.subscription?.planId);

    // Calculate total savings
    const totalSaved = usageHistory.reduce((acc, curr) => acc + curr.savedAmount, 0);

    const handleCancel = async () => {
        if (!window.confirm("Tem certeza que deseja cancelar? Você perderá os descontos ao fim do período.")) return;
        setLoadingAction(true);
        try {
            const updated = await subscriptionService.cancel(user);
            updateUser(updated);
        } catch (e) {
            alert("Erro ao cancelar");
        } finally {
            setLoadingAction(false);
        }
    };

    const handleReactivate = async () => {
        if (!window.confirm("Deseja reativar sua assinatura agora?")) return;
        setLoadingAction(true);
        try {
            const updated = await subscriptionService.reactivate(user);
            updateUser(updated);
        } catch (e) {
            alert("Erro ao reativar");
        } finally {
            setLoadingAction(false);
        }
    };

    const handleSaveProfile = async () => {
        setLoadingAction(true);
        try {
            const updatedUser = { ...user, ...editForm };
            await subscriptionService.updateUserProfile(updatedUser);
            updateUser(updatedUser);
            setIsEditing(false);
            alert('Dados atualizados com sucesso!');
        } catch (e) {
            alert("Erro ao atualizar perfil");
        } finally {
            setLoadingAction(false);
        }
    };

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // VALIDAÇÃO DE TAMANHO (10MB)
            const maxSize = 10 * 1024 * 1024; // 10MB
            if (file.size > maxSize) {
                alert("O arquivo é muito grande. O tamanho máximo permitido é 10MB.");
                e.target.value = ''; // Reset input
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setEditForm(prev => ({ ...prev, photoUrl: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const getStatusBadge = () => {
        switch (user.status) {
            case SubscriptionStatus.ACTIVE:
                return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-200"><CheckCircle className="w-4 h-4" /> Ativa</span>;
            case SubscriptionStatus.INACTIVE:
                return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold bg-red-100 text-red-800 border border-red-200"><AlertTriangle className="w-4 h-4" /> Inativa</span>;
            case SubscriptionStatus.CANCELED:
                return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold bg-orange-100 text-orange-800 border border-orange-200"><Calendar className="w-4 h-4" /> Cancelada (Vigente)</span>;
            case SubscriptionStatus.PENDING:
                return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold bg-yellow-100 text-yellow-800 border border-yellow-200"><Clock className="w-4 h-4" /> Pagamento em Análise</span>;
            default:
                return null;
        }
    };

    return (
        <div className="max-w-6xl mx-auto py-10 px-4">
            <h1 className="text-3xl font-bold text-[#134a79] mb-8">Meu Perfil</h1>

            {/* Header Card */}
            <div className="bg-white shadow-lg rounded-2xl overflow-hidden mb-8 border border-gray-100 relative">
                {/* Edit Toggle Button */}
                {!isEditing && (
                    <button
                        onClick={() => setIsEditing(true)}
                        className="absolute top-4 right-4 bg-gray-100 p-2 rounded-full hover:bg-gray-200 text-gray-600 transition-colors z-10"
                        title="Editar Perfil"
                    >
                        <Edit className="w-5 h-5" />
                    </button>
                )}

                <div className="p-8 sm:flex sm:items-center sm:justify-between bg-gradient-to-r from-gray-50 to-white">
                    <div className="sm:flex sm:items-center w-full">
                        <div className="mb-4 sm:mb-0 sm:mr-6 relative group">
                            <div className="relative">
                                <img
                                    className="h-24 w-24 rounded-full sm:h-32 sm:w-32 object-cover border-4 border-white shadow-md bg-white"
                                    src={isEditing ? editForm.photoUrl : user.photoUrl}
                                    alt=""
                                />
                                {isEditing && (
                                    <>
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center cursor-pointer hover:bg-black/60 transition-colors"
                                        >
                                            <Camera className="text-white w-8 h-8" />
                                        </div>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            className="hidden"
                                            accept="image/*"
                                            onChange={handlePhotoUpload}
                                        />
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="flex-1">
                            {isEditing ? (
                                <div className="space-y-3 max-w-md">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase">Nome</label>
                                        <input
                                            type="text"
                                            className="w-full border border-gray-300 rounded p-2 text-lg font-bold bg-white focus:ring-[#fc709f] focus:border-[#fc709f]"
                                            value={editForm.name}
                                            onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase">Email</label>
                                        <input
                                            type="email"
                                            className="w-full border border-gray-300 rounded p-2 bg-white focus:ring-[#fc709f] focus:border-[#fc709f]"
                                            value={editForm.email}
                                            onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                                        />
                                    </div>
                                    <div className="flex gap-2 pt-2">
                                        <button
                                            onClick={handleSaveProfile}
                                            disabled={loadingAction}
                                            className="bg-[#fc709f] text-white px-4 py-2 rounded-lg font-bold hover:bg-[#e05080] flex items-center gap-2 text-sm"
                                        >
                                            <Save className="w-4 h-4" /> Salvar
                                        </button>
                                        <button
                                            onClick={() => {
                                                setIsEditing(false);
                                                setEditForm({ name: user.name, email: user.email, photoUrl: user.photoUrl });
                                            }}
                                            className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-bold hover:bg-gray-300 flex items-center gap-2 text-sm"
                                        >
                                            <X className="w-4 h-4" /> Cancelar
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <h2 className="text-3xl font-bold text-[#134a79] mb-1">{user.name}</h2>
                                    <p className="text-gray-500 mb-3">{user.email}</p>
                                    {getStatusBadge()}
                                </>
                            )}
                        </div>
                    </div>

                    {/* Savings Summary */}
                    <div className={`mt-6 sm:mt-0 bg-[#a6d6e6]/20 rounded-xl p-4 border border-[#a6d6e6]/30 text-center sm:text-right ${isEditing ? 'hidden md:block' : ''}`}>
                        <p className="text-[#134a79] text-sm font-medium mb-1 flex items-center gap-1 justify-center sm:justify-end">
                            <TrendingUp className="w-4 h-4" /> Economia Total
                        </p>
                        <p className="text-3xl font-extrabold text-[#134a79]">
                            R$ {totalSaved.toFixed(2).replace('.', ',')}
                        </p>
                    </div>
                </div>

                <div className="px-8 py-6 grid grid-cols-1 gap-8 md:grid-cols-2 border-t border-gray-50">
                    {/* Personal Data */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-100">
                            <UserIcon className="text-[#fc709f] w-5 h-5" />
                            <h3 className="font-semibold text-gray-900">Dados Pessoais</h3>
                        </div>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">CPF</span>
                                <span className="font-mono text-gray-900 bg-gray-50 px-2 rounded border border-gray-100">{user.cpf}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Membro desde</span>
                                <span className="font-medium text-gray-900">{new Date(user.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Subscription Data */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-100">
                            <CreditCard className="text-[#fc709f] w-5 h-5" />
                            <h3 className="font-semibold text-gray-900">Assinatura e Cobrança</h3>
                        </div>

                        {user.subscription ? (
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600 text-sm">Plano Atual</span>
                                    <span className="font-bold text-[#134a79]">{currentPlan?.name || 'Personalizado'}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600 text-sm">
                                        {user.status === SubscriptionStatus.CANCELED ? 'Expira em' : 'Próxima cobrança'}
                                    </span>
                                    <span className="text-sm font-medium text-gray-900">
                                        {new Date(user.subscription.currentPeriodEnd).toLocaleDateString()}
                                    </span>
                                </div>

                                <div className="pt-2 flex gap-3">
                                    {user.status === SubscriptionStatus.ACTIVE ? (
                                        <button
                                            onClick={handleCancel}
                                            disabled={loadingAction}
                                            className="text-red-600 text-sm font-medium hover:bg-red-50 px-3 py-1.5 rounded transition-colors border border-transparent hover:border-red-100"
                                        >
                                            {loadingAction ? 'Processando...' : 'Cancelar Assinatura'}
                                        </button>
                                    ) : user.status === SubscriptionStatus.PENDING ? (
                                        <button
                                            disabled
                                            className="w-full bg-yellow-100 text-yellow-800 text-sm font-bold py-2 rounded-lg flex items-center justify-center gap-2 cursor-wait"
                                        >
                                            <Loader className="w-4 h-4 animate-spin" /> Validando Pagamento...
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleReactivate}
                                            disabled={loadingAction}
                                            className="w-full bg-[#fc709f] text-white text-sm font-bold py-2 rounded-lg hover:bg-[#e05080] transition-shadow shadow-sm"
                                        >
                                            {loadingAction ? 'Processando...' : 'Reativar Assinatura Agora'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-4">
                                <p className="text-gray-500 text-sm mb-3">Você não possui um plano ativo.</p>
                                <Link to="/plans" className="text-[#fc709f] font-bold hover:underline text-sm">
                                    Ver Planos Disponíveis
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Usage History Section */}
                <div className="bg-white shadow rounded-lg overflow-hidden flex flex-col h-full border border-gray-100">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-gray-500" />
                        <h3 className="text-lg font-medium text-gray-900">Histórico de Uso</h3>
                    </div>
                    <div className="flex-grow">
                        {usageHistory.length > 0 ? (
                            <ul className="divide-y divide-gray-200">
                                {usageHistory.map((item) => (
                                    <li key={item.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                                        <div className="flex justify-between items-start mb-1">
                                            <div>
                                                <p className="font-bold text-[#134a79] text-sm">{item.partnerName}</p>
                                                <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                                                    <Tag className="w-3 h-3" /> {item.serviceName}
                                                </p>
                                            </div>
                                            <span className="text-xs text-gray-400">
                                                {new Date(item.date).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <div className="mt-2 flex items-center justify-between bg-[#a6d6e6]/20 rounded-lg p-2">
                                            <div className="text-xs text-gray-500">
                                                <span className="line-through block">R$ {item.originalPrice.toFixed(2)}</span>
                                            </div>
                                            <div className="text-right">
                                                <span className="block text-sm font-bold text-[#134a79]">
                                                    Pagou: R$ {item.finalPrice.toFixed(2)}
                                                </span>
                                                <span className="text-xs font-semibold text-[#fc709f]">
                                                    Economizou: R$ {item.savedAmount.toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="p-8 text-center text-gray-500 text-sm flex flex-col items-center">
                                <div className="bg-gray-100 p-3 rounded-full mb-3">
                                    <Tag className="w-6 h-6 text-gray-400" />
                                </div>
                                <p>Você ainda não usou seu cartão.</p>
                                <Link to="/" className="text-[#fc709f] mt-2 font-medium text-xs hover:underline">
                                    Buscar Parceiros
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Invoices History */}
                <div className="bg-white shadow rounded-lg overflow-hidden flex flex-col h-full border border-gray-100">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-gray-500" />
                        <h3 className="text-lg font-medium text-gray-900">Histórico de Pagamentos</h3>
                    </div>
                    <div className="flex-grow">
                        {invoices.length > 0 ? (
                            <ul className="divide-y divide-gray-200">
                                {invoices.map((inv) => (
                                    <li key={inv.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">
                                                Mensalidade Viva Mais
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {new Date(inv.date).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="text-sm font-medium text-gray-900">
                                                R$ {inv.amount.toFixed(2).replace('.', ',')}
                                            </span>
                                            <div className="flex items-center gap-1 text-green-600 text-xs font-bold bg-green-50 px-2 py-1 rounded">
                                                <CheckCircle className="w-3 h-3" /> Pago
                                            </div>
                                            <button className="text-blue-600 hover:text-blue-800 text-xs font-medium">
                                                PDF
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="p-8 text-center text-gray-500 text-sm flex flex-col items-center">
                                <div className="bg-gray-100 p-3 rounded-full mb-3">
                                    <FileText className="w-6 h-6 text-gray-400" />
                                </div>
                                Nenhuma fatura encontrada.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};