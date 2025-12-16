# 🔍 Auditoria do Projeto - Cartão Viva Mais

**Data:** 16/12/2024  
**Versão:** 1.0  
**Status:** Migração Parcial (Firebase → Supabase + Asaas)

---

## 📊 Resumo Executivo

### ✅ Implementado com Sucesso:
- Autenticação com Supabase
- Integração com Asaas (pagamentos)
- Página de Checkout
- Super Admin (ultimocampos@gmail.com)
- Edição de perfil

### ⚠️ Pendente/Inconsistente:
- Migração completa do Firebase
- Webhooks do Asaas
- Sincronização de dados
- Testes end-to-end

---

## 🔴 PONTOS CRÍTICOS QUE PRECISAM DE ATUALIZAÇÃO

### 1. **DUPLICAÇÃO DE SERVIÇOS DE AUTENTICAÇÃO**

**Problema:** Existem 2 serviços de autenticação:
- `services/authService.ts` (Firebase - ANTIGO)
- `services/supabaseAuthService.ts` (Supabase - NOVO)

**Impacto:** Confusão no código, possível uso incorreto

**Solução Recomendada:**
```bash
# Renomear o antigo para backup
mv services/authService.ts services/authService.firebase.backup.ts

# Renomear o novo para ser o principal
mv services/supabaseAuthService.ts services/authService.ts

# Atualizar imports em todos os arquivos
```

**Arquivos Afetados:**
- `context/AuthContext.tsx` ✅ (já usa Supabase)
- Outros componentes que possam importar o antigo

---

### 2. **SUBSCRIPTION SERVICE AINDA USA FIREBASE**

**Problema:** `services/subscriptionService.ts` ainda importa Firebase:
```typescript
import { db, storage } from '../firebaseConfig';
import { collection, doc, getDocs, updateDoc, ... } from 'firebase/firestore';
```

**Funções que precisam migrar:**
- ✅ `updateUserProfile` - JÁ MIGRADO
- ❌ `getInvoices` - Usa Firestore
- ❌ `getUsageHistory` - Usa Firestore
- ❌ `cancel` - Usa Firestore
- ❌ `reactivate` - Usa Firestore
- ❌ `getAllPartners` - Usa Firestore
- ❌ `getPartnerProfile` - Usa Firestore
- ❌ `updatePartnerProfile` - Usa Firestore + Storage
- ❌ `deletePartner` - Usa Firestore
- ❌ `getAdminDashboardData` - Usa Firestore

**Prioridade:** 🔴 ALTA

---

### 3. **FALTA TABELA DE FATURAS (INVOICES) NO SUPABASE**

**Problema:** Faturas ainda estão no Firebase

**Solução:**
```sql
-- Criar tabela de faturas
CREATE TABLE public.invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  date TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'PAID',
  asaas_payment_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para buscar faturas por usuário
CREATE INDEX idx_invoices_user_id ON public.invoices(user_id);

-- RLS
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own invoices"
  ON public.invoices FOR SELECT
  USING (auth.uid() = user_id);
```

**Prioridade:** 🟡 MÉDIA

---

### 4. **FALTA TABELA DE HISTÓRICO DE USO NO SUPABASE**

**Problema:** Histórico de uso ainda está no Firebase

**Solução:**
```sql
-- Criar tabela de histórico de uso
CREATE TABLE public.usage_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  partner_name TEXT NOT NULL,
  service_name TEXT NOT NULL,
  original_price DECIMAL(10,2) NOT NULL,
  final_price DECIMAL(10,2) NOT NULL,
  saved_amount DECIMAL(10,2) NOT NULL,
  date TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice
CREATE INDEX idx_usage_history_user_id ON public.usage_history(user_id);
CREATE INDEX idx_usage_history_date ON public.usage_history(date DESC);

-- RLS
ALTER TABLE public.usage_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own usage history"
  ON public.usage_history FOR SELECT
  USING (auth.uid() = user_id);
```

**Prioridade:** 🟡 MÉDIA

---

### 5. **FALTA TABELA DE PARCEIROS NO SUPABASE**

**Problema:** Parceiros ainda estão no Firebase

**Solução:**
```sql
-- Criar tabela de parceiros
CREATE TABLE public.partners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  specialties TEXT[] NOT NULL DEFAULT '{}',
  address TEXT NOT NULL,
  discount_percentage INTEGER NOT NULL,
  services JSONB NOT NULL DEFAULT '[]',
  whatsapp_number TEXT,
  image_url TEXT,
  gallery TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_partners_name ON public.partners(name);
CREATE INDEX idx_partners_specialties ON public.partners USING GIN(specialties);

-- RLS (público pode ler)
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read partners"
  ON public.partners FOR SELECT
  USING (true);

CREATE POLICY "Only admins can insert partners"
  ON public.partners FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

CREATE POLICY "Only admins can update partners"
  ON public.partners FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );
```

**Prioridade:** 🟡 MÉDIA

---

### 6. **WEBHOOK DO ASAAS NÃO IMPLEMENTADO**

**Problema:** Não há endpoint para receber notificações do Asaas

**Solução:** Criar Edge Function no Supabase:

```typescript
// supabase/functions/asaas-webhook/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )

  const event = await req.json()

  if (event.event === 'PAYMENT_RECEIVED') {
    // Atualizar status do usuário para ACTIVE
    const { asaas_customer_id } = event.payment
    
    await supabase
      .from('users')
      .update({ status: 'ACTIVE' })
      .eq('asaas_customer_id', asaas_customer_id)
  }

  if (event.event === 'PAYMENT_OVERDUE') {
    // Atualizar status para INACTIVE
    const { asaas_customer_id } = event.payment
    
    await supabase
      .from('users')
      .update({ status: 'INACTIVE' })
      .eq('asaas_customer_id', asaas_customer_id)
  }

  return new Response('OK', { status: 200 })
})
```

**Prioridade:** 🔴 ALTA

---

### 7. **UPLOAD DE IMAGENS USA FIREBASE STORAGE**

**Problema:** `subscriptionService.ts` usa Firebase Storage para upload de imagens

**Solução:** Migrar para Supabase Storage:

```typescript
// Exemplo de upload no Supabase Storage
const uploadToSupabase = async (file: File, path: string) => {
  const { data, error } = await supabase.storage
    .from('partners') // bucket name
    .upload(path, file)
  
  if (error) throw error
  
  const { data: { publicUrl } } = supabase.storage
    .from('partners')
    .getPublicUrl(path)
  
  return publicUrl
}
```

**Prioridade:** 🟡 MÉDIA

---

### 8. **DEPENDÊNCIAS DO FIREBASE AINDA INSTALADAS**

**Problema:** `package.json` ainda tem dependências do Firebase

**Solução:**
```bash
npm uninstall firebase
```

**⚠️ ATENÇÃO:** Só fazer isso DEPOIS de migrar todos os serviços!

**Prioridade:** 🟢 BAIXA (fazer por último)

---

### 9. **FALTA VALIDAÇÃO DE DADOS NO CHECKOUT**

**Problema:** Página de checkout não valida dados antes de enviar

**Solução:** Adicionar validações:
- CPF válido
- Email válido
- Telefone válido
- Dados do cartão (se aplicável)

**Prioridade:** 🟡 MÉDIA

---

### 10. **FALTA TRATAMENTO DE ERROS CONSISTENTE**

**Problema:** Alguns lugares usam `alert()`, outros `console.error()`

**Solução:** Criar um sistema de notificações:
```typescript
// utils/notifications.ts
export const notify = {
  success: (message: string) => {
    // Toast ou modal de sucesso
  },
  error: (message: string) => {
    // Toast ou modal de erro
  },
  warning: (message: string) => {
    // Toast ou modal de aviso
  }
}
```

**Prioridade:** 🟢 BAIXA

---

## 📋 CHECKLIST DE MIGRAÇÃO

### Fase 1: Banco de Dados (Supabase)
- [x] Tabela `users`
- [x] Campos `phone` e `asaas_customer_id`
- [ ] Tabela `invoices`
- [ ] Tabela `usage_history`
- [ ] Tabela `partners`
- [ ] Bucket de Storage para imagens

### Fase 2: Serviços
- [x] `supabaseAuthService` (login, register, logout)
- [x] `asaasService` (pagamentos)
- [ ] Migrar `subscriptionService` completamente
- [ ] Webhook do Asaas

### Fase 3: Frontend
- [x] Página de Checkout
- [x] Edição de perfil
- [ ] Validações de formulário
- [ ] Sistema de notificações
- [ ] Loading states consistentes

### Fase 4: Limpeza
- [ ] Remover `authService.ts` (Firebase)
- [ ] Remover dependências do Firebase
- [ ] Remover `firebaseConfig.ts`
- [ ] Atualizar documentação

---

## 🎯 PRIORIDADES RECOMENDADAS

### 🔴 URGENTE (Fazer Agora)
1. Implementar webhook do Asaas
2. Migrar funções críticas do `subscriptionService`

### 🟡 IMPORTANTE (Próxima Sprint)
3. Criar tabelas faltantes no Supabase
4. Migrar upload de imagens para Supabase Storage
5. Adicionar validações no checkout

### 🟢 MELHORIAS (Backlog)
6. Sistema de notificações
7. Remover Firebase completamente
8. Testes automatizados

---

## 📝 NOTAS ADICIONAIS

### Compatibilidade
- ✅ Autenticação: 100% Supabase
- ⚠️ Dados: 50% Supabase / 50% Firebase
- ✅ Pagamentos: 100% Asaas

### Segurança
- ✅ RLS habilitado no Supabase
- ✅ Super Admin configurado
- ⚠️ Falta validação de dados no frontend
- ⚠️ Falta rate limiting

### Performance
- ✅ Realtime habilitado
- ✅ Índices criados
- ⚠️ Falta otimização de queries
- ⚠️ Falta cache

---

## 🚀 PRÓXIMOS PASSOS SUGERIDOS

1. **Criar tabelas faltantes no Supabase** (30 min)
2. **Implementar webhook do Asaas** (1h)
3. **Migrar `subscriptionService` para Supabase** (2h)
4. **Testar fluxo completo de pagamento** (1h)
5. **Documentar mudanças** (30 min)

**Tempo Total Estimado:** ~5 horas

---

**Gerado por:** Antigravity AI  
**Última Atualização:** 16/12/2024 14:27
