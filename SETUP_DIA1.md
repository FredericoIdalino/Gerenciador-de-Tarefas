# Dia 1 - Setup + CRUD Base ✅

## O que foi implementado

### ✅ Configuração Inicial
- [x] Next.js 15 com TypeScript e Tailwind
- [x] package.json com todas as dependências
- [x] Configurações (tsconfig, tailwind, postcss, drizzle)
- [x] Validação de env com @t3-oss/env-nextjs
- [x] Estrutura de pastas completa

### ✅ Database Schema
- [x] Tabela `tasks` (id, title, description, status, priority, dueDate, timestamps)
- [x] Tabela `users` (preparada para NextAuth - Dia 2)
- [x] Tabelas NextAuth (accounts, sessions, verificationTokens)
- [x] Client Drizzle configurado

### ✅ tRPC Setup Completo
- [x] `src/server/api/trpc.ts` - Configuração base com publicProcedure
- [x] `src/server/api/root.ts` - Router raiz
- [x] `src/server/api/routers/task.ts` - CRUD completo:
  - `list` - Lista todas as tasks (com filtros básicos preparados)
  - `getById` - Busca task por ID
  - `create` - Cria nova task
  - `update` - Atualiza task existente
  - `delete` - Deleta task
  - `updateStatus` - Atualiza apenas o status
- [x] `src/lib/trpc/client.ts` - Client React
- [x] `src/lib/trpc/server.ts` - Server helper
- [x] `src/app/api/trpc/[trpc]/route.ts` - API handler

### ✅ Componentes shadcn/ui
- [x] Button
- [x] Input
- [x] Label
- [x] Dialog
- [x] Select
- [x] Card
- [x] Badge

### ✅ Componentes de Tasks
- [x] `TaskCard.tsx` - Card individual com ações
- [x] `TaskForm.tsx` - Formulário de criar/editar (react-hook-form + zod)
- [x] `TaskList.tsx` - Lista de tasks com CRUD completo

### ✅ Páginas
- [x] `src/app/layout.tsx` - Layout global com providers
- [x] `src/app/providers.tsx` - Providers (tRPC + React Query)
- [x] `src/app/page.tsx` - Landing page (SSG)
- [x] `src/app/app/layout.tsx` - Layout da área protegida
- [x] `src/app/app/page.tsx` - Dashboard com estatísticas (SSR)
- [x] `src/app/app/tasks/page.tsx` - Lista de tasks (SSR)
- [x] `src/app/app/tasks/[id]/page.tsx` - Detalhes da task (SSR)
- [x] `src/app/error.tsx` - Error boundary
- [x] `src/app/loading.tsx` - Loading state

### ✅ Utilitários
- [x] `src/lib/utils.ts` - cn helper
- [x] `src/lib/env.ts` - Validação de env
- [x] `src/lib/id.ts` - Helper para gerar IDs

## Como testar

1. **Instalar dependências:**
```bash
npm install
```

2. **Configurar .env:**
```bash
cp .env.example .env
# Edite o .env com suas credenciais do Supabase
```

3. **Gerar migrations:**
```bash
npm run db:generate
```

4. **Aplicar migrations no Supabase:**
- Acesse o SQL Editor do Supabase
- Execute o SQL gerado em `database/migrations/`

5. **Rodar a aplicação:**
```bash
npm run dev
```

6. **Acessar:**
- Landing: http://localhost:3000
- Tasks: http://localhost:3000/app/tasks
- Dashboard: http://localhost:3000/app

## Funcionalidades Disponíveis

✅ Criar task
✅ Editar task
✅ Deletar task
✅ Visualizar lista de tasks
✅ Visualizar detalhes da task
✅ Mudar status da task
✅ Dashboard com estatísticas

## Próximos Passos (Dia 2)

- [ ] Configurar NextAuth v5
- [ ] Adicionar login/registro
- [ ] Proteger rotas com middleware
- [ ] Vincular tasks ao usuário logado
- [ ] Criar páginas de autenticação

## Notas Importantes

⚠️ **Por enquanto, as tasks não estão vinculadas a usuários** - Isso será implementado no Dia 2 com NextAuth.

⚠️ **As rotas `/app/*` não estão protegidas ainda** - Será implementado no Dia 2.

✅ **O CRUD está 100% funcional** - Você pode criar, editar, deletar e visualizar tasks normalmente.

