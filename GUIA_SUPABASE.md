# 🗄️ Guia Completo: Criar Banco de Dados no Supabase

Este guia te mostra passo a passo como criar e configurar o banco de dados no Supabase para o projeto completo.

## 📋 Pré-requisitos

- Conta no [Supabase](https://supabase.com) (gratuita)
- Projeto criado no Supabase

---

## 🚀 Passo a Passo

### 1. Criar Projeto no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Faça login ou crie uma conta
3. Clique em **"New Project"**
4. Preencha:
   - **Name**: Nome do seu projeto (ex: "gerenciador-tarefas")
   - **Database Password**: Crie uma senha forte (⚠️ **ANOTE ESSA SENHA!**)
   - **Region**: Escolha a região mais próxima (ex: South America - São Paulo)
5. Clique em **"Create new project"**
6. Aguarde alguns minutos enquanto o projeto é criado

### 2. Obter Connection String

1. No dashboard do Supabase, vá em **Settings** (⚙️) → **Database**
2. Role até a seção **"Connection string"**
3. Selecione **"URI"**
4. Copie a connection string (ela será algo como):
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   ```
5. Substitua `[YOUR-PASSWORD]` pela senha que você criou
6. Cole no seu arquivo `.env` como `DATABASE_URL`

### 3. Executar SQL no Supabase

1. No dashboard do Supabase, clique em **SQL Editor** no menu lateral
2. Clique em **"New query"**
3. Abra o arquivo `database/supabase-setup.sql` do projeto
4. **Copie TODO o conteúdo** do arquivo
5. Cole no SQL Editor do Supabase
6. Clique em **"Run"** (ou pressione `Ctrl+Enter`)
7. Aguarde a execução (deve aparecer "Success. No rows returned")

### 4. Verificar se Funcionou

Execute esta query no SQL Editor para verificar:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('users', 'tasks', 'accounts', 'sessions', 'verification_tokens')
ORDER BY table_name;
```

Você deve ver 5 tabelas listadas:
- ✅ accounts
- ✅ sessions
- ✅ tasks
- ✅ users
- ✅ verification_tokens

### 5. Verificar Estrutura das Tabelas

Para ver a estrutura de uma tabela específica:

```sql
-- Ver estrutura da tabela tasks
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'tasks'
ORDER BY ordinal_position;
```

---

## 📊 Estrutura Completa do Banco

### Tabelas Criadas

#### 1. **users** (Usuários)
- `id` - ID único do usuário
- `name` - Nome do usuário
- `email` - Email (único)
- `email_verified` - Data de verificação do email
- `image` - URL do avatar
- `password` - Hash da senha (bcrypt)
- `created_at` - Data de criação
- `updated_at` - Data de atualização

#### 2. **tasks** (Tarefas)
- `id` - ID único da task
- `title` - Título (obrigatório)
- `description` - Descrição
- `status` - Status: 'todo', 'in_progress', 'done'
- `priority` - Prioridade: 'low', 'medium', 'high'
- `due_date` - Data de vencimento
- `user_id` - ID do usuário (FK para users)
- `created_at` - Data de criação
- `updated_at` - Data de atualização

#### 3. **accounts** (Contas OAuth - NextAuth)
- Para autenticação com providers externos (Google, GitHub, etc.)
- Vinculada ao usuário

#### 4. **sessions** (Sessões - NextAuth)
- Sessões ativas dos usuários
- Vinculada ao usuário

#### 5. **verification_tokens** (Tokens de Verificação)
- Para recuperação de senha
- Tokens temporários

---

## 🔍 Índices Criados (Performance)

O script cria índices para otimizar queries:

- **users**: email, created_at
- **tasks**: user_id, status, priority, due_date, created_at, (user_id + status)
- **accounts**: user_id, provider
- **sessions**: user_id, session_token, expires
- **verification_tokens**: expires

---

## ⚙️ Funcionalidades Automáticas

### Triggers
- **update_updated_at_column**: Atualiza automaticamente o campo `updated_at` quando um registro é modificado
- Aplicado em: `users` e `tasks`

---

## 🔒 Segurança (RLS - Opcional)

O script inclui (comentado) políticas de Row Level Security do Supabase. Se quiser usar:

1. Descomente as seções de RLS no SQL
2. Isso fará com que usuários só vejam/modifiquem suas próprias tasks
3. Requer configuração adicional do Supabase Auth

**Nota**: Para este projeto, vamos usar NextAuth, então o RLS não é necessário.

---

## 🧪 Testar a Conexão

Depois de configurar tudo, teste a conexão:

1. Configure o `.env` com a `DATABASE_URL`
2. Execute no terminal:
```bash
npm run db:studio
```

Isso abre o Drizzle Studio onde você pode visualizar e gerenciar o banco.

---

## 📝 Próximos Passos

Após criar o banco:

1. ✅ Configure o `.env` com a `DATABASE_URL`
2. ✅ Gere as migrations do Drizzle (opcional, já temos o SQL):
   ```bash
   npm run db:generate
   ```
3. ✅ Teste a aplicação:
   ```bash
   npm run dev
   ```

---

## 🆘 Troubleshooting

### Erro: "relation already exists"
- Algumas tabelas já existem. Isso é normal se você executar o script mais de uma vez.
- O script usa `CREATE TABLE IF NOT EXISTS`, então é seguro executar novamente.

### Erro: "permission denied"
- Verifique se você está usando a connection string correta
- Certifique-se de que a senha está correta

### Erro: "connection refused"
- Verifique se o projeto do Supabase está ativo
- Verifique se a connection string está correta
- Verifique se não há firewall bloqueando

### Não consigo ver as tabelas
- Execute a query de verificação novamente
- Verifique se você está no schema correto (`public`)
- No Supabase, vá em **Table Editor** para ver as tabelas visualmente

---

## 📚 Recursos Úteis

- [Documentação do Supabase](https://supabase.com/docs)
- [Documentação do Drizzle ORM](https://orm.drizzle.team/)
- [Documentação do NextAuth](https://next-auth.js.org/)

---

## ✅ Checklist Final

- [ ] Projeto criado no Supabase
- [ ] Connection string copiada
- [ ] `.env` configurado com `DATABASE_URL`
- [ ] SQL executado no Supabase
- [ ] Tabelas verificadas (5 tabelas criadas)
- [ ] Índices criados
- [ ] Triggers funcionando
- [ ] Conexão testada com `db:studio`

---

**Pronto!** Seu banco de dados está configurado e pronto para uso! 🎉

