# 💳 Integração Asaas - Cartão Viva Mais

## 📋 O que foi implementado

### 1. Serviço de Pagamento (`services/asaasService.ts`)

Funções disponíveis:

#### Gerenciamento de Clientes
- ✅ `createOrUpdateCustomer(user)` - Cria ou atualiza cliente no Asaas
  - Cria automaticamente se não existir `asaasCustomerId`
  - Atualiza se já existir
  - Retorna o ID do cliente no Asaas

#### Assinaturas Recorrentes
- ✅ `createSubscription(customerId, plan, billingType)` - Cria assinatura recorrente
  - Tipos de pagamento: `BOLETO`, `CREDIT_CARD`, `PIX`
  - Ciclos: `MONTHLY` (mensal) ou `YEARLY` (anual)
  - Retorna ID da assinatura

- ✅ `cancelSubscription(subscriptionId)` - Cancela assinatura
- ✅ `getSubscription(subscriptionId)` - Busca detalhes da assinatura

#### Pagamentos
- ✅ `createPayment(customerId, value, billingType, description)` - Cria pagamento único
- ✅ `getCustomerPayments(customerId)` - Lista todos os pagamentos de um cliente

### 2. Configuração

Arquivo `.env.example` criado com:
```env
VITE_ASAAS_API_KEY=sua_api_key_aqui
```

### 3. Tipos Atualizados

- ✅ `User` agora inclui:
  - `phone?` - Telefone (opcional)
  - `asaasCustomerId?` - ID do cliente no Asaas

## 🚀 Como Usar

### Passo 1: Configurar API Key

1. Acesse https://www.asaas.com/config/api
2. Copie sua API Key (Sandbox ou Produção)
3. Crie/edite o arquivo `.env.local`:

```bash
# No terminal, execute:
echo "VITE_ASAAS_API_KEY=sua_api_key_aqui" > .env.local
```

### Passo 2: Exemplo de Uso - Criar Assinatura

```typescript
import { asaasService } from './services/asaasService';
import { MOCK_PLANS } from './constants';

// 1. Criar/Atualizar cliente no Asaas
const asaasCustomer = await asaasService.createOrUpdateCustomer(user);

// 2. Salvar asaasCustomerId no usuário (Supabase)
await supabase
  .from('users')
  .update({ asaas_customer_id: asaasCustomer.id })
  .eq('id', user.id);

// 3. Criar assinatura
const plan = MOCK_PLANS[0]; // Plano mensal
const subscription = await asaasService.createSubscription(
  asaasCustomer.id,
  plan,
  'CREDIT_CARD' // ou 'BOLETO' ou 'PIX'
);

// 4. Salvar assinatura no usuário
await supabase
  .from('users')
  .update({
    subscription: {
      planId: plan.id,
      asaasSubscriptionId: subscription.id,
      currentPeriodEnd: subscription.nextDueDate,
      cancelAtPeriodEnd: false
    },
    status: 'ACTIVE'
  })
  .eq('id', user.id);
```

### Passo 3: Webhook do Asaas

Para receber notificações de pagamento, você precisa configurar um webhook:

1. **Criar endpoint de webhook** (exemplo):

```typescript
// pages/api/webhook/asaas.ts
export async function POST(request: Request) {
  const event = await request.json();
  
  if (event.event === 'PAYMENT_RECEIVED') {
    // Pagamento confirmado
    const customerId = event.payment.customer;
    
    // Atualizar status do usuário no Supabase
    await supabase
      .from('users')
      .update({ status: 'ACTIVE' })
      .eq('asaas_customer_id', customerId);
  }
  
  if (event.event === 'PAYMENT_OVERDUE') {
    // Pagamento atrasado
    const customerId = event.payment.customer;
    
    await supabase
      .from('users')
      .update({ status: 'INACTIVE' })
      .eq('asaas_customer_id', customerId);
  }
  
  return new Response('OK', { status: 200 });
}
```

2. **Configurar no Asaas**:
   - Acesse: https://www.asaas.com/config/webhooks
   - URL: `https://seu-dominio.com/api/webhook/asaas`
   - Eventos: `PAYMENT_RECEIVED`, `PAYMENT_OVERDUE`, `PAYMENT_CONFIRMED`

## 📊 Fluxo Completo de Pagamento

```mermaid
graph TD
    A[Usuário escolhe plano] --> B[Criar cliente no Asaas]
    B --> C[Criar assinatura]
    C --> D[Gerar cobrança]
    D --> E{Tipo de pagamento}
    E -->|Boleto| F[Mostrar boleto]
    E -->|PIX| G[Mostrar QR Code]
    E -->|Cartão| H[Processar cartão]
    F --> I[Webhook: Pagamento confirmado]
    G --> I
    H --> I
    I --> J[Atualizar status: ACTIVE]
    J --> K[Liberar acesso]
```

## 🔐 Segurança

⚠️ **IMPORTANTE:**
- Nunca exponha a API Key no frontend
- Use variáveis de ambiente (`.env.local`)
- As chamadas ao Asaas devem ser feitas no backend (API Routes ou Edge Functions)

## 🧪 Testar em Sandbox

O Asaas oferece um ambiente de testes (Sandbox):

1. **API URL Sandbox**: `https://sandbox.asaas.com/api/v3`
2. **Cartões de teste**:
   - Aprovado: `5162306219378829`
   - Recusado: `5162306219378837`
3. **CPF de teste**: Qualquer CPF válido

## 📝 Próximos Passos

1. ✅ Serviço Asaas criado
2. ⏳ Adicionar campo `phone` no formulário de registro
3. ⏳ Criar página de checkout
4. ⏳ Implementar webhook para atualizar status
5. ⏳ Adicionar coluna `asaas_customer_id` no Supabase
6. ⏳ Criar Edge Function para processar pagamentos

## 🆘 Troubleshooting

### Erro: "API Key inválida"
- Verifique se copiou a API Key corretamente
- Confirme se está usando Sandbox ou Produção corretamente

### Erro: "Customer not found"
- Certifique-se de criar o cliente antes da assinatura
- Verifique se o `asaasCustomerId` foi salvo no banco

### Pagamento não atualiza status
- Verifique se o webhook está configurado
- Confira os logs do webhook no painel do Asaas

## 📚 Documentação Oficial

- API Asaas: https://docs.asaas.com/
- Webhooks: https://docs.asaas.com/reference/webhooks
- Sandbox: https://sandbox.asaas.com/
