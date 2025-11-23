# Gerenciador de Tarefas - T3 Stack

Sistema de gestão de tarefas construído com T3 Stack moderno.

## Stack Tecnológica

- **Next.js 15** (App Router)
- **tRPC 11**
- **NextAuth v5** + Drizzle ORM
- **PostgreSQL** (Supabase)
- **Zod** para validação
- **Tailwind CSS** + **shadcn/ui**
- **Zustand** para estado
- **TypeScript**

## Pré-requisitos

- Node.js 18+ 
- PostgreSQL (ou conta no Supabase)
- npm ou yarn

## Instalação

1. Clone o repositório e instale as dependências:

```bash
npm install
```

2. Configure as variáveis de ambiente:

Copie o arquivo `.env.example` para `.env` e preencha com suas credenciais:

```bash
cp .env.example .env
```

Edite o `.env` com:
- `DATABASE_URL`: URL de conexão do PostgreSQL (ex: do Supabase)
- `NEXTAUTH_SECRET`: Gere uma chave secreta (pode usar: `openssl rand -base64 32`)
- `NEXTAUTH_URL`: URL da aplicação (ex: `http://localhost:3000`)

3. Configure o banco de dados:

Gere as migrations:

```bash
npm run db:generate
```

Aplique as migrations no banco:

```bash
npm run db:migrate
```

Ou se estiver usando Supabase, você pode executar as migrations diretamente no SQL Editor.

4. Execute a aplicação:

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`

## Estrutura do Projeto

```
/
├── database/          # Schemas e migrations do Drizzle
├── src/
│   ├── app/          # App Router do Next.js
│   ├── server/       # tRPC routers e lógica do servidor
│   ├── lib/          # Utilitários e configurações
│   ├── features/     # Features organizadas (TaskManager)
│   ├── _shared/      # Componentes e utilitários compartilhados
│   └── components/   # Componentes shadcn/ui
```

## Scripts Disponíveis

- `npm run dev` - Inicia o servidor de desenvolvimento
- `npm run build` - Build para produção
- `npm run start` - Inicia o servidor de produção
- `npm run db:generate` - Gera migrations do Drizzle
- `npm run db:migrate` - Aplica migrations no banco
- `npm run db:studio` - Abre o Drizzle Studio

## Funcionalidades (Dia 1 - CRUD Base)

✅ CRUD completo de tasks
✅ Listagem de tasks
✅ Criação e edição de tasks
✅ Exclusão de tasks
✅ Visualização de detalhes
✅ Filtros básicos (será expandido no Dia 3)
✅ Ordenação por data

## Próximos Passos

- **Dia 2**: Autenticação com NextAuth v5
- **Dia 3**: Filtros avançados e Kanban Board
- **Dia 4**: Recuperação de senha e perfil de usuário
- **Dia 5**: Testes e Docker

## Notas

- Por enquanto, as tasks não estão vinculadas a usuários (será implementado no Dia 2)
- O sistema está funcionando sem autenticação para facilitar o desenvolvimento inicial

