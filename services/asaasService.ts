import { User, Plan } from '../types';

// Configuração do Asaas
const ASAAS_API_URL = 'https://sandbox.asaas.com/api/v3'; // Sandbox - trocar para produção depois
const ASAAS_API_KEY = import.meta.env.VITE_ASAAS_API_KEY || ''; // Será configurado no .env

interface AsaasCustomer {
    id: string;
    name: string;
    email: string;
    cpfCnpj: string;
}

interface AsaasSubscription {
    id: string;
    customer: string;
    billingType: 'BOLETO' | 'CREDIT_CARD' | 'PIX';
    cycle: 'MONTHLY' | 'YEARLY';
    value: number;
    nextDueDate: string;
    status: 'ACTIVE' | 'INACTIVE' | 'EXPIRED';
}

interface AsaasPayment {
    id: string;
    customer: string;
    billingType: 'BOLETO' | 'CREDIT_CARD' | 'PIX';
    value: number;
    dueDate: string;
    status: 'PENDING' | 'RECEIVED' | 'CONFIRMED' | 'OVERDUE' | 'REFUNDED';
    invoiceUrl?: string;
    bankSlipUrl?: string;
    pixQrCode?: string;
}

export const asaasService = {
    /**
     * Criar ou atualizar cliente no Asaas
     */
    createOrUpdateCustomer: async (user: User): Promise<AsaasCustomer> => {
        try {
            const customerData = {
                name: user.name,
                email: user.email,
                cpfCnpj: user.cpf.replace(/\D/g, ''), // Remove formatação
                mobilePhone: user.phone || '',
                notificationDisabled: false
            };

            // Se já existe asaasCustomerId, atualiza
            if (user.asaasCustomerId) {
                const response = await fetch(`${ASAAS_API_URL}/customers/${user.asaasCustomerId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'access_token': ASAAS_API_KEY
                    },
                    body: JSON.stringify(customerData)
                });

                if (!response.ok) {
                    throw new Error('Erro ao atualizar cliente no Asaas');
                }

                return await response.json();
            }

            // Senão, cria novo cliente
            const response = await fetch(`${ASAAS_API_URL}/customers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'access_token': ASAAS_API_KEY
                },
                body: JSON.stringify(customerData)
            });

            if (!response.ok) {
                throw new Error('Erro ao criar cliente no Asaas');
            }

            return await response.json();
        } catch (error) {
            console.error('Erro no Asaas - createOrUpdateCustomer:', error);
            throw error;
        }
    },

    /**
     * Criar assinatura recorrente
     */
    createSubscription: async (
        customerId: string,
        plan: Plan,
        billingType: 'BOLETO' | 'CREDIT_CARD' | 'PIX' = 'CREDIT_CARD'
    ): Promise<AsaasSubscription> => {
        try {
            const subscriptionData = {
                customer: customerId,
                billingType: billingType,
                cycle: plan.asaasCycle,
                value: plan.price,
                nextDueDate: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split('T')[0], // Amanhã
                description: `Assinatura ${plan.name} - Cartão Viva Mais`,
                endDate: null, // Assinatura sem data de término
                maxPayments: null // Ilimitado
            };

            const response = await fetch(`${ASAAS_API_URL}/subscriptions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'access_token': ASAAS_API_KEY
                },
                body: JSON.stringify(subscriptionData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.errors?.[0]?.description || 'Erro ao criar assinatura');
            }

            return await response.json();
        } catch (error) {
            console.error('Erro no Asaas - createSubscription:', error);
            throw error;
        }
    },

    /**
     * Cancelar assinatura
     */
    cancelSubscription: async (subscriptionId: string): Promise<void> => {
        try {
            const response = await fetch(`${ASAAS_API_URL}/subscriptions/${subscriptionId}`, {
                method: 'DELETE',
                headers: {
                    'access_token': ASAAS_API_KEY
                }
            });

            if (!response.ok) {
                throw new Error('Erro ao cancelar assinatura');
            }
        } catch (error) {
            console.error('Erro no Asaas - cancelSubscription:', error);
            throw error;
        }
    },

    /**
     * Obter detalhes de uma assinatura
     */
    getSubscription: async (subscriptionId: string): Promise<AsaasSubscription> => {
        try {
            const response = await fetch(`${ASAAS_API_URL}/subscriptions/${subscriptionId}`, {
                headers: {
                    'access_token': ASAAS_API_KEY
                }
            });

            if (!response.ok) {
                throw new Error('Erro ao buscar assinatura');
            }

            return await response.json();
        } catch (error) {
            console.error('Erro no Asaas - getSubscription:', error);
            throw error;
        }
    },

    /**
     * Listar pagamentos de um cliente
     */
    getCustomerPayments: async (customerId: string): Promise<AsaasPayment[]> => {
        try {
            const response = await fetch(`${ASAAS_API_URL}/payments?customer=${customerId}`, {
                headers: {
                    'access_token': ASAAS_API_KEY
                }
            });

            if (!response.ok) {
                throw new Error('Erro ao buscar pagamentos');
            }

            const data = await response.json();
            return data.data || [];
        } catch (error) {
            console.error('Erro no Asaas - getCustomerPayments:', error);
            throw error;
        }
    },

    /**
     * Criar pagamento único (não recorrente)
     */
    createPayment: async (
        customerId: string,
        value: number,
        billingType: 'BOLETO' | 'CREDIT_CARD' | 'PIX',
        description: string
    ): Promise<AsaasPayment> => {
        try {
            const paymentData = {
                customer: customerId,
                billingType: billingType,
                value: value,
                dueDate: new Date(new Date().setDate(new Date().getDate() + 3)).toISOString().split('T')[0], // 3 dias
                description: description
            };

            const response = await fetch(`${ASAAS_API_URL}/payments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'access_token': ASAAS_API_KEY
                },
                body: JSON.stringify(paymentData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.errors?.[0]?.description || 'Erro ao criar pagamento');
            }

            return await response.json();
        } catch (error) {
            console.error('Erro no Asaas - createPayment:', error);
            throw error;
        }
    }
};
