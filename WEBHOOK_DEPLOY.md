# 🔗 Webhook do Asaas - Guia de Deploy

## 📋 Pré-requisitos

1. **Supabase CLI instalado:**
```bash
npm install -g supabase
```

2. **Login no Supabase:**
```bash
supabase login
```

3. **Link com o projeto:**
```bash
supabase link --project-ref jtpipbsrloqwrgpdaboj
```

## 🚀 Deploy da Edge Function

### 1. Fazer Deploy

```bash
supabase functions deploy asaas-webhook --project-ref jtpipbsrloqwrgpdaboj
```

### 2. Obter a URL da Function

Após o deploy, a URL será algo como:
```
https://jtpipbsrloqwrgpdaboj.supabase.co/functions/v1/asaas-webhook
```

### 3. Configurar no Asaas

1. Acesse: https://www.asaas.com/config/webhooks
2. Clique em "Adicionar Webhook"
3. **URL:** `https://jtpipbsrloqwrgpdaboj.supabase.co/functions/v1/asaas-webhook`
4. **Eventos:** Selecione:
   - ✅ `PAYMENT_RECEIVED` - Pagamento confirmado
   - ✅ `PAYMENT_CONFIRMED` - Pagamento confirmado (alternativo)
   - ✅ `PAYMENT_OVERDUE` - Pagamento atrasado
   - ✅ `PAYMENT_CREATED` - Pagamento criado
5. Clique em "Salvar"

## 🧪 Testar o Webhook

### Opção 1: Teste Manual via Asaas

1. No painel do Asaas, vá em "Webhooks"
2. Clique em "Testar" no webhook criado
3. Escolha um evento (ex: `PAYMENT_RECEIVED`)
4. Clique em "Enviar Teste"

### Opção 2: Teste Local

```bash
# Rodar função localmente
supabase functions serve asaas-webhook

# Em outro terminal, enviar request de teste
curl -X POST http://localhost:54321/functions/v1/asaas-webhook \
  -H "Content-Type: application/json" \
  -d '{
    "event": "PAYMENT_RECEIVED",
    "payment": {
      "id": "pay_test_123",
      "customer": "cus_test_456",
      "value": 24.90,
      "paymentDate": "2024-12-16",
      "description": "Teste de pagamento"
    }
  }'
```

## 📊 Monitorar Logs

```bash
# Ver logs em tempo real
supabase functions logs asaas-webhook --project-ref jtpipbsrloqwrgpdaboj
```

## 🔐 Segurança (Opcional)

Para adicionar validação de assinatura do Asaas:

1. No Asaas, copie o "Token de Acesso" do webhook
2. Adicione validação na Edge Function:

```typescript
const asaasToken = req.headers.get('asaas-access-token')
if (asaasToken !== Deno.env.get('ASAAS_WEBHOOK_TOKEN')) {
  return new Response('Unauthorized', { status: 401 })
}
```

3. Configure a variável de ambiente:
```bash
supabase secrets set ASAAS_WEBHOOK_TOKEN=seu_token_aqui --project-ref jtpipbsrloqwrgpdaboj
```

## 🔄 Fluxo Completo

```mermaid
graph TD
    A[Asaas: Pagamento Confirmado] --> B[Webhook enviado]
    B --> C[Edge Function recebe]
    C --> D{Tipo de Evento?}
    D -->|PAYMENT_RECEIVED| E[Atualizar status: ACTIVE]
    D -->|PAYMENT_OVERDUE| F[Atualizar status: INACTIVE]
    D -->|PAYMENT_CREATED| G[Criar fatura PENDING]
    E --> H[Criar/Atualizar fatura: PAID]
    F --> I[Notificar usuário]
    G --> J[Aguardar pagamento]
```

## 📝 Eventos Tratados

| Evento | Ação | Status do Usuário |
|--------|------|-------------------|
| `PAYMENT_RECEIVED` | Ativa assinatura + cria fatura | `ACTIVE` |
| `PAYMENT_CONFIRMED` | Ativa assinatura + cria fatura | `ACTIVE` |
| `PAYMENT_OVERDUE` | Desativa assinatura | `INACTIVE` |
| `PAYMENT_CREATED` | Cria fatura pendente | Sem alteração |

## 🆘 Troubleshooting

### Erro: "Function not found"
```bash
# Verificar se a função foi deployada
supabase functions list --project-ref jtpipbsrloqwrgpdaboj
```

### Erro: "Unauthorized"
```bash
# Verificar variáveis de ambiente
supabase secrets list --project-ref jtpipbsrloqwrgpdaboj
```

### Webhook não está sendo chamado
1. Verifique se a URL está correta no Asaas
2. Verifique os logs: `supabase functions logs asaas-webhook`
3. Teste manualmente com curl

## 📚 Documentação Adicional

- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Asaas Webhooks](https://docs.asaas.com/reference/webhooks)

---

**Última Atualização:** 16/12/2024
