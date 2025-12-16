import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { subscriptionService } from '../services/subscriptionService';
import { Plan, SubscriptionStatus } from '../types';
import { Check, CreditCard, ShieldCheck, Zap, Lock, QrCode, Banknote } from 'lucide-react';

export const Plans: React.FC = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    subscriptionService.getPlans().then(data => {
      setPlans(data);
      setLoading(false);
    });
  }, []);

  const handleSubscribe = async (plan: Plan) => {
    if (!user) {
      // Redireciona direto para o cadastro para agilizar o fluxo
      navigate('/register');
      return;
    }

    // Redireciona para a página de checkout
    navigate('/checkout');
  };

  const isCurrentPlan = (planId: string) => {
    return user?.subscription?.planId === planId && user?.status === SubscriptionStatus.ACTIVE;
  };

  return (
    <div className="min-h-screen bg-[#f0f9ff] py-16 px-4">
      <div className="max-w-7xl mx-auto text-center mb-16">
        <h1 className="text-4xl font-extrabold text-[#134a79] mb-4">Escolha seu plano</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Invista na sua saúde. Acesso ilimitado a descontos, validação digital e rede de parceiros exclusivos.
        </p>
      </div>

      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8 items-start">
        {loading ? (
          <p className="text-center w-full col-span-2 text-gray-500">Carregando planos...</p>
        ) : plans.map((plan) => (
          <div
            key={plan.id}
            className={`
              relative bg-white rounded-2xl shadow-xl overflow-hidden border-2 transition-transform hover:scale-105
              ${plan.interval === 'year' ? 'border-[#fc709f] ring-4 ring-[#fc709f]/10' : 'border-[#a6d6e6]'}
            `}
          >
            {plan.interval === 'year' && (
              <div className="bg-[#fc709f] text-white text-center text-sm font-bold py-1 uppercase tracking-wider">
                Melhor Custo-Benefício
              </div>
            )}

            <div className="p-8">
              <h3 className="text-2xl font-bold text-[#134a79]">{plan.name}</h3>
              <div className="mt-4 flex items-baseline">
                <span className="text-5xl font-extrabold text-[#134a79]">R$ {plan.price.toFixed(2).replace('.', ',')}</span>
                <span className="ml-1 text-xl text-gray-500">/{plan.interval === 'month' ? 'mês' : 'ano'}</span>
              </div>
              <p className="mt-2 text-sm text-gray-400">Pix, Boleto ou Cartão de Crédito.</p>

              <ul className="mt-8 space-y-4">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start">
                    <div className="flex-shrink-0">
                      <Check className="h-6 w-6 text-[#fc709f]" />
                    </div>
                    <p className="ml-3 text-base text-gray-700">{feature}</p>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSubscribe(plan)}
                disabled={processing !== null || isCurrentPlan(plan.id)}
                className={`
                  mt-8 w-full block py-4 px-6 rounded-xl text-center font-bold text-lg transition-all
                  ${isCurrentPlan(plan.id)
                    ? 'bg-gray-100 text-gray-400 cursor-default'
                    : 'bg-[#fc709f] hover:bg-[#e05080] text-white shadow-lg hover:shadow-pink-200'
                  }
                  ${processing === plan.id ? 'opacity-80 cursor-wait' : ''}
                `}
              >
                {processing === plan.id ? (
                  <span className="flex items-center justify-center gap-2">
                    <Zap className="animate-spin w-5 h-5" /> Processando...
                  </span>
                ) : isCurrentPlan(plan.id) ? (
                  "Plano Atual"
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    {plan.interval === 'year' ? 'Assinar Anual' : 'Assinar Mensal'}
                    <CreditCard className="w-5 h-5 ml-1" />
                  </span>
                )}
              </button>
            </div>

            <div className="bg-gray-50 p-4 text-center">
              <div className="flex justify-center gap-4 text-gray-400 mb-2">
                <QrCode className="w-6 h-6" title="Pix" />
                <Banknote className="w-6 h-6" title="Boleto" />
                <CreditCard className="w-6 h-6" title="Cartão" />
              </div>
              <p className="text-xs text-gray-500 flex items-center justify-center gap-1">
                <ShieldCheck className="w-4 h-4 text-[#134a79]" /> Processado via <strong>Asaas</strong>
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="max-w-xl mx-auto mt-12 text-center text-sm text-gray-400">
        <p className="flex items-center justify-center gap-2 mb-2"><Lock className="w-3 h-3" /> Ambiente Seguro</p>
        <p>Seus dados são protegidos e processados diretamente pelo gateway de pagamento Asaas. Não armazenamos seus dados bancários.</p>
      </div>
    </div>
  );
};