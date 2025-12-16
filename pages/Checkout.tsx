import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, FileText, QrCode, Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { asaasService } from '../services/asaasService';
import { supabase } from '../supabaseConfig';
import { Plan } from '../types';
import { MOCK_PLANS } from '../constants';

type PaymentMethod = 'CREDIT_CARD' | 'BOLETO' | 'PIX';

export const Checkout: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [selectedPlan, setSelectedPlan] = useState<Plan>(MOCK_PLANS[0]);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CREDIT_CARD');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string>('');
    const [paymentData, setPaymentData] = useState<any>(null);

    const handleCheckout = async () => {
        if (!user) {
            setError('Você precisa estar logado para assinar');
            return;
        }

        setIsProcessing(true);
        setError('');

        try {
            // 1. Criar/Atualizar cliente no Asaas
            console.log('Criando cliente no Asaas...');
            const asaasCustomer = await asaasService.createOrUpdateCustomer(user);

            // 2. Salvar asaasCustomerId no Supabase
            if (!user.asaasCustomerId) {
                await supabase
                    .from('users')
                    .update({ asaas_customer_id: asaasCustomer.id })
                    .eq('id', user.id);
            }

            // 3. Criar assinatura no Asaas
            console.log('Criando assinatura...');
            const subscription = await asaasService.createSubscription(
                asaasCustomer.id,
                selectedPlan,
                paymentMethod
            );

            // 4. Salvar dados da assinatura no Supabase
            await supabase
                .from('users')
                .update({
                    subscription: {
                        planId: selectedPlan.id,
                        asaasSubscriptionId: subscription.id,
                        currentPeriodEnd: subscription.nextDueDate,
                        cancelAtPeriodEnd: false
                    }
                })
                .eq('id', user.id);

            // 5. Buscar o primeiro pagamento gerado
            const payments = await asaasService.getCustomerPayments(asaasCustomer.id);
            const latestPayment = payments[0];

            setPaymentData({
                subscription,
                payment: latestPayment
            });

            console.log('Assinatura criada com sucesso!', subscription);
        } catch (err: any) {
            console.error('Erro no checkout:', err);
            setError(err.message || 'Erro ao processar pagamento. Tente novamente.');
        } finally {
            setIsProcessing(false);
        }
    };

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-4">Acesso Restrito</h2>
                    <p className="text-gray-600 mb-4">Você precisa estar logado para assinar</p>
                    <button
                        onClick={() => navigate('/login')}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                    >
                        Fazer Login
                    </button>
                </div>
            </div>
        );
    }

    if (paymentData) {
        return (
            <div className="min-h-screen bg-gray-50 py-12">
                <div className="max-w-2xl mx-auto px-4">
                    <div className="bg-white rounded-lg shadow-lg p-8">
                        <div className="text-center mb-6">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Assinatura Criada!</h2>
                            <p className="text-gray-600">Agora finalize o pagamento para ativar sua conta</p>
                        </div>

                        {paymentMethod === 'BOLETO' && paymentData.payment.bankSlipUrl && (
                            <div className="border-t pt-6">
                                <h3 className="font-semibold mb-4">Boleto Bancário</h3>
                                <a
                                    href={paymentData.payment.bankSlipUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block w-full bg-blue-600 text-white text-center py-3 rounded-lg hover:bg-blue-700 mb-4"
                                >
                                    Visualizar Boleto
                                </a>
                                <p className="text-sm text-gray-600">
                                    Vencimento: {new Date(paymentData.payment.dueDate).toLocaleDateString('pt-BR')}
                                </p>
                            </div>
                        )}

                        {paymentMethod === 'PIX' && paymentData.payment.pixQrCode && (
                            <div className="border-t pt-6">
                                <h3 className="font-semibold mb-4 text-center">Pagar com PIX</h3>
                                <div className="flex justify-center mb-4">
                                    <img
                                        src={`data:image/png;base64,${paymentData.payment.pixQrCode}`}
                                        alt="QR Code PIX"
                                        className="w-64 h-64"
                                    />
                                </div>
                                <p className="text-sm text-gray-600 text-center">
                                    Escaneie o QR Code com o app do seu banco
                                </p>
                            </div>
                        )}

                        {paymentMethod === 'CREDIT_CARD' && (
                            <div className="border-t pt-6">
                                <p className="text-center text-gray-600">
                                    Seu cartão será cobrado automaticamente todo mês
                                </p>
                            </div>
                        )}

                        <div className="mt-6 text-center">
                            <button
                                onClick={() => navigate('/profile')}
                                className="text-blue-600 hover:text-blue-700"
                            >
                                Ir para Meu Perfil
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-3xl font-bold text-center mb-8">Finalizar Assinatura</h1>

                {/* Seleção de Plano */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                    <h2 className="text-xl font-semibold mb-4">Escolha seu Plano</h2>
                    <div className="grid md:grid-cols-2 gap-4">
                        {MOCK_PLANS.map((plan) => (
                            <div
                                key={plan.id}
                                onClick={() => setSelectedPlan(plan)}
                                className={`border-2 rounded-lg p-4 cursor-pointer transition ${selectedPlan.id === plan.id
                                    ? 'border-blue-600 bg-blue-50'
                                    : 'border-gray-200 hover:border-blue-300'
                                    }`}
                            >
                                <h3 className="font-bold text-lg mb-2">{plan.name}</h3>
                                <p className="text-3xl font-bold text-blue-600 mb-2">
                                    R$ {plan.price.toFixed(2)}
                                    <span className="text-sm text-gray-600">/{plan.interval === 'month' ? 'mês' : 'ano'}</span>
                                </p>
                                <ul className="text-sm text-gray-600 space-y-1">
                                    {plan.features.map((feature, idx) => (
                                        <li key={idx}>✓ {feature}</li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Método de Pagamento */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                    <h2 className="text-xl font-semibold mb-4">Método de Pagamento</h2>
                    <div className={`grid gap-4 ${selectedPlan.interval === 'year' ? 'md:grid-cols-2' : 'md:grid-cols-1'}`}>
                        {/* Cartão de Crédito - Sempre disponível */}
                        <button
                            onClick={() => setPaymentMethod('CREDIT_CARD')}
                            className={`border-2 rounded-lg p-4 flex flex-col items-center transition ${paymentMethod === 'CREDIT_CARD'
                                ? 'border-blue-600 bg-blue-50'
                                : 'border-gray-200 hover:border-blue-300'
                                }`}
                        >
                            <CreditCard className="w-8 h-8 mb-2" />
                            <span className="font-semibold">Cartão de Crédito</span>
                            <span className="text-xs text-gray-500 mt-1">Recorrente</span>
                        </button>

                        {/* PIX - Apenas para plano anual */}
                        {selectedPlan.interval === 'year' && (
                            <button
                                onClick={() => setPaymentMethod('PIX')}
                                className={`border-2 rounded-lg p-4 flex flex-col items-center transition ${paymentMethod === 'PIX'
                                    ? 'border-blue-600 bg-blue-50'
                                    : 'border-gray-200 hover:border-blue-300'
                                    }`}
                            >
                                <QrCode className="w-8 h-8 mb-2" />
                                <span className="font-semibold">PIX</span>
                                <span className="text-xs text-gray-500 mt-1">Pagamento único</span>
                            </button>
                        )}
                    </div>

                    {/* Mensagem informativa */}
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-800">
                            {selectedPlan.interval === 'month' ? (
                                <>
                                    <strong>Plano Mensal:</strong> Pagamento recorrente automático no cartão de crédito.
                                </>
                            ) : (
                                <>
                                    <strong>Plano Anual:</strong> Escolha entre cartão de crédito (recorrente) ou PIX (pagamento único).
                                </>
                            )}
                        </p>
                    </div>
                </div>

                {/* Erro */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                {/* Botão de Finalizar */}
                <button
                    onClick={handleCheckout}
                    disabled={isProcessing}
                    className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                >
                    {isProcessing ? (
                        <>
                            <Loader className="animate-spin mr-2" />
                            Processando...
                        </>
                    ) : (
                        `Assinar por R$ ${selectedPlan.price.toFixed(2)}/${selectedPlan.interval === 'month' ? 'mês' : 'ano'}`
                    )}
                </button>
            </div>
        </div>
    );
};
