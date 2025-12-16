# 📦 Configuração do Storage - Supabase

## 🎯 Criar Bucket para Imagens dos Parceiros

### Passo 1: Acessar o Dashboard

1. Acesse: https://supabase.com/dashboard/project/jtpipbsrloqwrgpdaboj/storage/buckets
2. Faça login se necessário

### Passo 2: Criar Bucket

1. Clique em **"New bucket"**
2. Preencha:
   - **Name:** `partners`
   - **Public bucket:** ✅ Marque esta opção (para permitir acesso público às imagens)
   - **File size limit:** 5MB (ou conforme necessário)
   - **Allowed MIME types:** `image/*` (apenas imagens)
3. Clique em **"Create bucket"**

### Passo 3: Configurar Políticas de Acesso

Após criar o bucket, configure as políticas:

#### Política 1: Leitura Pública

```sql
-- Permitir que qualquer um veja as imagens
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'partners' );
```

#### Política 2: Upload Apenas para Admins

```sql
-- Apenas admins podem fazer upload
CREATE POLICY "Admin Upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'partners' AND
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'ADMIN'
  )
);
```

#### Política 3: Atualização Apenas para Admins

```sql
-- Apenas admins podem atualizar
CREATE POLICY "Admin Update"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'partners' AND
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'ADMIN'
  )
);
```

#### Política 4: Deleção Apenas para Admins

```sql
-- Apenas admins podem deletar
CREATE POLICY "Admin Delete"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'partners' AND
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'ADMIN'
  )
);
```

### Passo 4: Verificar

Execute no SQL Editor:

```sql
-- Verificar se o bucket foi criado
SELECT * FROM storage.buckets WHERE name = 'partners';

-- Verificar políticas
SELECT * FROM storage.policies WHERE bucket_id = 'partners';
```

## 📁 Estrutura de Pastas

As imagens serão organizadas assim:

```
partners/
├── {partner_id}_cover_{timestamp}.jpg     # Imagem de capa
├── {partner_id}_gallery_{timestamp}_0.jpg # Galeria 1
├── {partner_id}_gallery_{timestamp}_1.jpg # Galeria 2
└── ...
```

## 🔗 Obter URL Pública

Após o upload, as URLs serão:

```
https://jtpipbsrloqwrgpdaboj.supabase.co/storage/v1/object/public/partners/{filename}
```

## 🧪 Testar Upload

Você pode testar o upload via código:

```typescript
const { data, error } = await supabase.storage
  .from('partners')
  .upload('test_image.jpg', file)

if (error) console.error(error)
else console.log('Upload bem-sucedido!', data)
```

## ⚠️ Importante

- ✅ Bucket deve ser **público** para que as imagens apareçam no site
- ✅ Apenas **admins** podem fazer upload
- ✅ Limite de **5MB** por arquivo
- ✅ Apenas arquivos de **imagem** são permitidos

---

**Última Atualização:** 16/12/2024
