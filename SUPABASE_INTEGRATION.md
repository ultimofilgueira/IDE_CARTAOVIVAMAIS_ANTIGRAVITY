# 🚀 Integração Supabase - Cartão Viva Mais

## ✅ O que foi implementado

### 1. Configuração do Supabase
- **Arquivo**: `supabaseConfig.ts`
- **Projeto**: CARTAO VIVA MAIS (ID: jtpipbsrloqwrgpdaboj)
- **Região**: sa-east-1 (São Paulo)
- **URL**: https://jtpipbsrloqwrgpdaboj.supabase.co

### 2. Banco de Dados
Tabela `users` criada com:
- ✅ Campos: id, name, email, cpf, role, status, photo_url, created_at, updated_at
- ✅ RLS (Row Level Security) habilitado
- ✅ Políticas de segurança configuradas
- ✅ Realtime habilitado para sincronização automática
- ✅ Índices para performance (email, cpf)
- ✅ Trigger para atualizar `updated_at` automaticamente

### 3. Serviço de Autenticação
- **Arquivo**: `services/supabaseAuthService.ts`
- Funções implementadas:
  - ✅ `login()` - Autenticação com email/senha
  - ✅ `register()` - Registro de novos usuários
  - ✅ `logout()` - Encerrar sessão
  - ✅ `getUserByCpf()` - Buscar usuário por CPF
  - ✅ `getCurrentUser()` - Obter usuário da sessão atual

### 4. Context Atualizado
- **Arquivo**: `context/AuthContext.tsx`
- ✅ Migrado do Firebase para Supabase
- ✅ Realtime habilitado - atualiza automaticamente quando dados mudam
- ✅ Persistência em localStorage
- ✅ Auto-promote para ADMIN (email: ultimocampos@gmail.com)

### 5. Dependências
- ✅ `@supabase/supabase-js` v2.39.0 adicionado ao package.json
- ✅ Instalado com sucesso

## 🧪 Como Testar

### 1. Iniciar o servidor
```bash
npm run dev
```

### 2. Criar um usuário de teste
Acesse a página de registro e crie uma conta com:
- Nome: Seu nome
- Email: seu@email.com
- CPF: 12345678900
- Senha: mínimo 6 caracteres

### 3. Verificar no Supabase Dashboard
1. Acesse: https://supabase.com/dashboard/project/jtpipbsrloqwrgpdaboj
2. Vá em **Authentication** → **Users** para ver usuários criados
3. Vá em **Table Editor** → **users** para ver os dados completos

### 4. Testar Realtime
1. Faça login na aplicação
2. Abra o Supabase Dashboard
3. Edite manualmente o campo `status` do usuário para `ACTIVE`
4. A aplicação deve atualizar automaticamente sem refresh!

## 🔐 Segurança (RLS)

As seguintes políticas estão ativas:

1. **Leitura**: Usuários só podem ler seus próprios dados
2. **Atualização**: Usuários só podem atualizar seus próprios dados
3. **Inserção**: Permitido durante o registro (auth.uid() = id)

## 📊 Realtime Sync

O sistema sincroniza automaticamente quando:
- Status da assinatura muda (INACTIVE → ACTIVE)
- Dados do perfil são atualizados
- Qualquer campo da tabela `users` é modificado

## 🔄 Migração Firebase → Supabase

### Arquivos mantidos (compatibilidade):
- `firebaseConfig.ts` - Mantido para não quebrar código existente
- `services/authService.ts` - Mantido como backup

### Arquivos novos:
- `supabaseConfig.ts` - Configuração do Supabase
- `services/supabaseAuthService.ts` - Serviço de autenticação Supabase

### Arquivos modificados:
- `context/AuthContext.tsx` - Agora usa Supabase
- `package.json` - Adicionado @supabase/supabase-js

## 🎯 Próximos Passos

1. **Migrar dados do Firebase** (se houver usuários existentes)
2. **Testar integração com Asaas** - Webhook deve atualizar status no Supabase
3. **Configurar Email Templates** no Supabase para confirmação de conta
4. **Adicionar autenticação social** (Google, Facebook) se necessário
5. **Remover Firebase** quando tudo estiver migrado

## 🐛 Troubleshooting

### Erro: "Cannot find module '@supabase/supabase-js'"
**Solução**: Execute `npm install` no terminal

### Erro: "Invalid API key"
**Solução**: Verifique se as credenciais em `supabaseConfig.ts` estão corretas

### Realtime não funciona
**Solução**: Verifique se a tabela `users` está na publicação `supabase_realtime`:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.users;
```

## 📞 Suporte

- Documentação Supabase: https://supabase.com/docs
- Dashboard do Projeto: https://supabase.com/dashboard/project/jtpipbsrloqwrgpdaboj
