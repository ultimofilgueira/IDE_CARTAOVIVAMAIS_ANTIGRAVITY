# 👑 Super Administrador - Cartão Viva Mais

## 📧 Email do Super Admin

**Email:** `ultimocampos@gmail.com`

## 🔐 Funcionalidades

### Auto-Promote Automático

O sistema possui uma lógica de **Super Admin Auto-Promote** que garante que o email `ultimocampos@gmail.com` sempre tenha privilégios de ADMIN.

### Como Funciona:

1. **No Registro:**
   - Quando `ultimocampos@gmail.com` cria uma conta, ela é automaticamente criada com `role: ADMIN`
   - Não precisa de aprovação manual

2. **No Login:**
   - Toda vez que `ultimocampos@gmail.com` faz login, o sistema verifica se o role é ADMIN
   - Se não for, atualiza automaticamente para ADMIN
   - Mensagem no console: "⚡ Super Admin detectado. Atualizando permissões..."

## 🎯 Permissões do ADMIN

O usuário ADMIN tem acesso a:

- ✅ **Painel Administrativo** (`/admin`)
- ✅ **Gerenciar todos os usuários**
- ✅ **Ver estatísticas do sistema**
- ✅ **Gerenciar parceiros**
- ✅ **Acessar qualquer área do sistema** (pode fazer login como qualquer role)

## 🧪 Como Testar

### Opção 1: Criar Nova Conta

1. Acesse: http://localhost:3000/#/register
2. Preencha:
   - **Nome:** Último Campos
   - **Email:** ultimocampos@gmail.com
   - **CPF:** Qualquer CPF válido
   - **Senha:** Sua senha
3. Clique em "Finalizar Cadastro"
4. ✅ Conta criada automaticamente como ADMIN

### Opção 2: Login com Conta Existente

1. Se já existe uma conta com `ultimocampos@gmail.com`
2. Faça login normalmente
3. ✅ Sistema promove automaticamente para ADMIN (se ainda não for)

## 🔍 Verificar Permissões

Após fazer login, você pode verificar se é ADMIN:

1. Abra o **Console do Navegador** (F12)
2. Digite: `localStorage.getItem('user')`
3. Procure por `"role":"ADMIN"`

Ou simplesmente:

1. Tente acessar: http://localhost:3000/#/admin
2. Se conseguir acessar, você é ADMIN ✅

## 🛡️ Segurança

### Proteção no Código

A verificação de Super Admin está em dois lugares:

1. **`services/supabaseAuthService.ts`** (linha 30 e 89)
   - Garante que o email sempre seja promovido

2. **Banco de Dados (Supabase)**
   - O role é armazenado na tabela `users`
   - Pode ser verificado/alterado manualmente no Supabase Dashboard

### Alterar Super Admin Email

Se precisar mudar o email do super admin:

1. Edite `services/supabaseAuthService.ts`
2. Substitua `ultimocampos@gmail.com` pelo novo email
3. Reinicie o servidor

## 📊 Verificar no Supabase

Para ver todos os admins no banco:

1. Acesse: https://supabase.com/dashboard/project/jtpipbsrloqwrgpdaboj
2. Vá em **Table Editor** → **users**
3. Filtre por `role = 'ADMIN'`

## 🚨 Troubleshooting

### Problema: Não consigo acessar /admin

**Solução:**
1. Faça logout
2. Faça login novamente com `ultimocampos@gmail.com`
3. Verifique no console se aparece: "⚡ Super Admin detectado..."

### Problema: Role não está mudando

**Solução:**
1. Limpe o localStorage: `localStorage.clear()`
2. Faça login novamente
3. Se persistir, verifique no Supabase Dashboard se o role está correto

## 📝 Notas Importantes

- ⚠️ O email `ultimocampos@gmail.com` é **hardcoded** no sistema
- ⚠️ Qualquer pessoa com acesso a esse email terá privilégios de ADMIN
- ⚠️ Em produção, considere adicionar autenticação de dois fatores (2FA)
- ✅ O sistema garante que esse email sempre seja ADMIN, mesmo que alguém tente alterar manualmente no banco

## 🔄 Fluxo Completo

```mermaid
graph TD
    A[Usuário tenta registrar/login] --> B{Email é ultimocampos@gmail.com?}
    B -->|Sim| C[Definir role como ADMIN]
    B -->|Não| D[Definir role como CLIENT]
    C --> E[Salvar no banco]
    D --> E
    E --> F[Login bem-sucedido]
    F --> G{É ADMIN?}
    G -->|Sim| H[Acesso total ao sistema]
    G -->|Não| I[Acesso limitado]
```

---

**Última atualização:** 16/12/2024
